import { choice, num, traps as numTraps } from '../build.ts';
import { r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Sens, Skill } from '../types.ts';
import { faitNature } from './nature.donnees.ts';
import {
  ACCORDS,
  DIRECTS,
  FORMES,
  GROUPES_PREP,
  INDIRECTS,
  INVARIABLES,
  LIGNES_INVARIABLES,
  LIGNES_PREP,
  MINI_PHRASES,
  MOTS_AMBIGUS,
  PHRASES_AUTRES_LIENS,
  PHRASES_PREP,
  PHRASES_SUB,
  PREPOSITIONS,
  PREPS_RARES,
  RELATIONS,
  REPRISES,
  SENS_NATURE_CM2,
  SUBS_RARES,
  TRANSFORMATIONS,
  UN_INVARIABLE,
  VARIABLES,
  VERBES_COD,
  VERBES_COI,
  faitNatureCm2,
  phraseComplete,
  phraseRemplacee,
  sourcesDeCm2,
  type Accord,
  type Forme,
  type Objet,
  type PhraseSub,
  type Remplacement,
  type Reprise,
  type SensConjonction,
} from './nature-cm2.donnees.ts';
import { appariement, at, avecOuSansAccents, document, pickN, textTraps } from './outils.ts';

/**
 * Chapitre « Nature des mots » (CM2). Programme de français du cycle 3 (BO du 17 avril 2025), CM2 :
 * « Identifier les mots, un groupe de mots selon leur nature/classe grammaticale ».
 */
const programme = (id: string) =>
  `Programme de français du cycle 3 (BO du 17 avril 2025), CM2 — « ${faitNatureCm2(id).citation} »`;

/** Lignes d'un petit texte dont une au moins compte pour la question. */
function troisLignes<T extends { readonly n: number }>(rng: Rng, lignes: readonly T[]): T[] {
  const bonne = rng.pick(lignes.filter((l) => l.n > 0));
  return rng.shuffle([
    bonne,
    ...pickN(
      rng,
      lignes.filter((l) => l !== bonne),
      2,
    ),
  ]);
}

const total = (lignes: readonly { readonly n: number }[]) => lignes.reduce((s, l) => s + l.n, 0);

/**
 * Écritures acceptées d’une réponse (la première est celle qu’on montre) : avec ou sans accents (la notion ne
 * porte pas sur eux), « oe » pour « œ », sans trait d’union et avec ou sans point final.
 */
const ecritures = (s: string): string[] => [
  ...new Set(
    [s, s.replace(/œ/g, 'oe'), s.replace(/-/g, ' ')].flatMap(avecOuSansAccents).flatMap((x) => {
      const nu = x.replace(/\.$/, '');
      return [x, nu, `${nu}.`];
    }),
  ),
];
const saisie = (mot: string) => ({ mode: 'text' as const, accepted: ecritures(mot) });

/** Une bulle par ligne du texte (les mots à compter), puis le total. */
function etapesDecompte(lignes: readonly { readonly texte: string }[], liste: readonly string[], n: number): string[] {
  return [
    ...lignes.map((l, i) => {
      const vus = (l.texte.toLowerCase().match(/\p{L}+/gu) ?? []).filter((m) => liste.includes(m));
      return vus.length > 0
        ? `Ligne ${i + 1} : compte ${vus.map((m) => `« ${m} »`).join(' et ')}.`
        : `Ligne ${i + 1} : observe bien, aucun mot à compter.`;
    }),
    `Additionne les trois lignes : **${n}**.`,
  ];
}

// ───────────────────────── 1. Prépositions ─────────────────────────

const NOMS_SIMPLES = ['chien', 'maison', 'gâteau', 'vélo', 'jardin'];
const VERBES_SIMPLES = ['chante', 'mange', 'dort', 'dessine', 'saute'];

function prepositionsDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const bon = rng.pick(['dans', 'sur', 'avec', 'sans', 'pour', 'chez']);
      const nom = rng.pick(NOMS_SIMPLES);
      const verbe = rng.pick(VERBES_SIMPLES);
      const { answer, traps } = choice(rng, bon, [
        { label: nom, why: `« ${nom} » est un nom : on peut dire « un » ou « une » devant.` },
        { label: verbe, why: `« ${verbe} » est un verbe : il dit ce qu’on fait.` },
      ]);
      return {
        prompt: 'Quel mot est une préposition ?',
        answer,
        traps,
        hint: 'C’est un petit mot qui se place devant un autre mot ou un groupe.',
        steps: [
          'Cherche le petit mot qui peut ouvrir un groupe.',
          `Écarte « ${nom} », un nom. Écarte aussi « ${verbe} », un verbe.`,
          `Choisis **${bon}**.`,
        ],
      };
    }
    case 2: {
      const p = rng.pick(PHRASES_PREP);
      const { answer, traps } = choice(rng, p.prep, [
        { label: p.det, why: `« ${p.det} » accompagne un nom : c’est un déterminant.` },
        { label: p.nom, why: `« ${p.nom} » est un nom.` },
        { label: p.verbe, why: `« ${p.verbe} » est un verbe : il change avec le sujet.` },
      ]);
      return {
        prompt: `Dans « ${p.texte} », quel mot est une préposition ?`,
        answer,
        traps,
        hint: 'Cherche le petit mot qui ne change pas et qui ouvre un groupe.',
        steps: [
          `Repère le verbe : « ${p.verbe} ».`,
          'Cherche le petit mot invariable qui ouvre un groupe.',
          `Choisis **${p.prep}**.`,
        ],
      };
    }
    case 3: {
      const p = rng.pick(PHRASES_PREP);
      const accepted = ecritures(p.prep);
      return {
        prompt: `Écris la préposition de cette phrase : « ${p.texte} »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [p.det, `« ${p.det} » accompagne un nom : c’est un déterminant.`],
          [p.nom, `« ${p.nom} » est un nom.`],
          [p.verbe, `« ${p.verbe} » est un verbe.`],
        ]),
        hint: 'Elle est petite, elle ne change jamais et elle ouvre un groupe.',
        steps: [
          `Écarte le nom « ${p.nom} » et le déterminant « ${p.det} ».`,
          `Écarte aussi le verbe « ${p.verbe} ».`,
          `Écris **${p.prep}**.`,
        ],
      };
    }
    case 4: {
      if (rng.int(0, 1) === 0) {
        const p = rng.pick(PREPS_RARES);
        const accepted = ecritures(p.prep);
        return {
          prompt: `Écris la préposition en entier (un ou plusieurs mots) : « ${p.texte} »`,
          answer: { kind: 'text', accepted },
          traps: textTraps(
            accepted,
            p.faux.map(
              (x) =>
                [x, `« ${x} » ne convient pas. Cherche tous les mots placés juste devant « ${p.suite} ».`] as const,
            ),
          ),
          hint: 'Certaines prépositions ont plusieurs mots. Garde-les tous.',
          steps: [
            `Repère le groupe « ${p.suite} » dans la phrase.`,
            'Regarde les mots placés juste devant. Garde la préposition entière.',
            `Écris **${p.prep}**.`,
          ],
        };
      }
      const rel = rng.shuffle(RELATIONS);
      const groupes = rel.map((x) => rng.pick(GROUPES_PREP[x]));
      const { right, pairs } = appariement(rng, rel);
      return {
        prompt: `Associe chaque groupe à ce qu’il dit : ${groupes.join(' ; ')}.`,
        answer: { kind: 'match', left: groupes, right, pairs },
        hint: 'Pose une question : où ? quand ? pourquoi ? dans quel but ? contre quoi ?',
        steps: [
          'Lis chaque groupe. Regarde sa préposition.',
          'Demande-toi : où, quand, pourquoi, dans quel but, contre quoi ?',
          `Associe : **${groupes.map((g, i) => `${g} → ${at(rel, i)}`).join(' ; ')}**.`,
        ],
      };
    }
    default: {
      const lignes = troisLignes(rng, LIGNES_PREP);
      const n = total(lignes);
      return {
        prompt: 'Lis le texte. Combien de prépositions comptes-tu ?',
        figure: document(
          'Petit texte',
          lignes.map((l) => l.texte),
        ),
        answer: num(n),
        traps: numTraps(r(n), [
          [lignes.filter((l) => l.n > 0).length, 'Une même ligne peut contenir deux prépositions.'],
          [n + 1, 'Vérifie : un adverbe ou un déterminant n’est pas une préposition.'],
          [n - 1, 'Tu en as oublié une : relis chaque ligne jusqu’au bout.'],
        ]),
        hint: 'Cherche les petits mots invariables qui ouvrent un groupe.',
        steps: etapesDecompte(lignes, PREPOSITIONS, n),
      };
    }
  }
}

// ───────────────────────── 2. Conjonctions de subordination ─────────────────────────

const SUB = 'une conjonction de subordination';
const COORD = 'une conjonction de coordination';
const PREP = 'une préposition';
const LISTE_COORD = 'mais, ou, et, or, ni, car';

const SENS_LABEL: Record<SensConjonction, string> = {
  'le temps': 'le temps (quand ?)',
  'la cause': 'la cause (pourquoi ?)',
  'le but': 'le but (dans quel but ?)',
  'la condition': 'l’hypothèse (à quelle condition ?)',
  'la concession': 'la concession (et pourtant…)',
};
/** Le même sens, sans la question qui l’accompagne. */
const sensCourt = (s: SensConjonction): string => (s === 'la condition' ? 'l’hypothèse' : s);

const phraseSub = (p: PhraseSub) => `${p.principale} ${p.sub}.`;

function subordinationNature(rng: Rng): QuestionDraft {
  const sub = rng.int(0, 1) === 0;
  const p = sub ? rng.pick(PHRASES_SUB) : undefined;
  const autre = rng.pick(PHRASES_AUTRES_LIENS);
  const texte = p ? phraseSub(p) : autre.texte;
  const mot = p ? p.conj : autre.mot;
  const bon = p ? SUB : autre.nature;
  const why: Record<string, string> = {
    [SUB]: `Ici, « ${mot} » n’ouvre pas de proposition subordonnée.`,
    [COORD]: `Les conjonctions de coordination sont : ${LISTE_COORD}. « ${mot} » n’y est pas.`,
    [PREP]: `Une préposition ouvre un groupe, souvent un nom. Regarde ce qui suit « ${mot} ».`,
    'un verbe': `« ${mot} » ne se conjugue pas : ce n’est pas un verbe.`,
  };
  const { answer, traps } = choice(
    rng,
    bon,
    [SUB, COORD, PREP, 'un verbe'].filter((x) => x !== bon).map((x) => ({ label: x, why: why[x] ?? '' })),
  );
  const observation =
    bon === SUB
      ? [
          `Regarde ce qui suit « ${mot} » : trouve un verbe conjugué.`,
          `Remarque : « ${mot} » ouvre une proposition subordonnée.`,
        ]
      : bon === COORD
        ? [`Relis la liste : ${LISTE_COORD}.`, `Trouve « ${mot} » dans cette liste.`]
        : [
            `Regarde ce qui suit « ${mot} » : un groupe sans verbe conjugué.`,
            `Vérifie la liste ${LISTE_COORD} : « ${mot} » n’y est pas.`,
          ];
  return {
    prompt: `Choisis la nature de « ${mot} » : « ${texte} »`,
    answer,
    traps,
    hint: 'Pense d’abord aux conjonctions de coordination. Puis cherche un verbe après le mot.',
    steps: [...observation, `Choisis **${bon}**.`],
  };
}

function subordinationDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick(PHRASES_SUB);
      const nom = p.nom;
      const verbe = p.verbe;
      const { answer, traps } = choice(rng, p.conj, [
        { label: nom, why: `« ${nom} » est un nom : on peut mettre un déterminant devant.` },
        { label: verbe, why: `« ${verbe} » est un verbe : il se conjugue.` },
      ]);
      return {
        prompt: `Dans « ${phraseSub(p)} », quelle est la conjonction de subordination ?`,
        answer,
        traps,
        hint: 'Cherche ce qui relie les deux parties de la phrase.',
        steps: ['Repère les deux parties de la phrase.', `Regarde le début de « ${p.sub} ».`, `Choisis **${p.conj}**.`],
      };
    }
    case 2:
      return subordinationNature(rng);
    case 3: {
      const p = rng.pick(PHRASES_SUB);
      const accepted = ecritures(p.conj);
      return {
        prompt: `Écris la conjonction de subordination de cette phrase : « ${phraseSub(p)} »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [p.nom, `« ${p.nom} » est un nom.`],
          [p.verbe, `« ${p.verbe} » est un verbe.`],
          [p.sub, 'Tu as copié toute la proposition : écris seulement la conjonction.'],
        ]),
        hint: 'Elle ouvre la partie qui dépend de l’autre. Elle peut avoir deux mots.',
        steps: [
          `Mets de côté la partie principale : « ${p.principale} ».`,
          `Regarde les premiers mots de « ${p.sub} ».`,
          `Écris **${p.conj}**.`,
        ],
      };
    }
    case 4: {
      if (rng.int(0, 1) === 0) {
        const p = rng.pick(SUBS_RARES);
        const premier = p.texte.split(' ')[0] ?? '';
        const pourquoi = p.conj.startsWith(`${premier.toLowerCase()} `)
          ? 'Écris la conjonction en entier : elle a plusieurs mots.'
          : 'La conjonction n’est pas toujours le premier mot : cherche la subordonnée.';
        const accepted = p.accepted.flatMap(ecritures);
        return {
          prompt: `Écris la conjonction de subordination : « ${p.texte} »`,
          answer: { kind: 'text', accepted },
          traps: textTraps(accepted, [
            [premier, pourquoi],
            ['que', 'Écris la conjonction en entier : elle peut avoir plusieurs mots.'],
            ['et', '« et » est une conjonction de coordination. Cherche une conjonction de subordination.'],
          ]),
          hint: 'La subordonnée peut être au début. La conjonction peut avoir une apostrophe.',
          steps: [
            `Repère la partie qui dépend de l’autre : « ${p.sub} ».`,
            'Prends les mots qui la font commencer. Laisse le sujet.',
            ...(p.accepted.length > 1 ? ['Remarque : devant une voyelle, le « e » devient une apostrophe.'] : []),
            `Écris **${p.conj}**.`,
          ],
        };
      }
      const phrases = rng
        .shuffle(Object.keys(SENS_LABEL) as SensConjonction[])
        .map((s) => rng.pick(PHRASES_SUB.filter((p) => p.sens === s)));
      const left = phrases.map(phraseSub);
      const { right, pairs } = appariement(
        rng,
        phrases.map((p) => SENS_LABEL[p.sens]),
      );
      return {
        prompt: `Associe chaque phrase au sens de sa conjonction : ${phrases.map((p) => p.conj).join(', ')}.`,
        answer: { kind: 'match', left, right, pairs },
        hint: 'Pose une question : quand ? pourquoi ? dans quel but ? à quelle condition ? malgré quoi ?',
        steps: [
          'Lis chaque phrase et repère sa conjonction.',
          'Demande-toi : quand, pourquoi, dans quel but, à quelle condition, malgré quoi ?',
          `Associe : **${phrases.map((p) => `${p.conj} → ${sensCourt(p.sens)}`).join(' ; ')}**.`,
        ],
      };
    }
    default: {
      const lignes = pickN(rng, PHRASES_SUB, 3);
      const i = rng.int(0, 2);
      const p = at(lignes, i);
      const accepted = ecritures(`${p.sub}.`);
      return {
        prompt: `Lis le texte. Recopie la proposition subordonnée de la ligne ${i + 1}.`,
        figure: document('Phrases complexes', lignes.map(phraseSub)),
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [p.principale, 'C’est la proposition principale. La subordonnée commence par la conjonction.'],
          [p.conj, 'Tu as écrit la conjonction seule : recopie toute la proposition.'],
          [p.sub.slice(p.conj.length + 1), 'La subordonnée commence avec la conjonction : ne l’oublie pas.'],
        ]),
        hint: 'Trouve la conjonction. La subordonnée commence avec elle et garde son verbe.',
        steps: [
          `Lis la ligne ${i + 1} et repère ses deux parties.`,
          `Trouve « ${p.conj} » : ce mot ouvre la subordonnée.`,
          `Recopie depuis la conjonction jusqu’au point : **${p.sub}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 3. Pronoms personnels compléments ─────────────────────────

const P_COMPL = 'un pronom personnel complément';
const P_SUJET = 'un pronom personnel sujet';
const OBJETS: readonly Objet[] = ['le', 'la', 'les', 'lui', 'leur'];

const regle = (x: Remplacement) =>
  x.pronom === 'lui' || x.pronom === 'leur'
    ? `« ${x.groupe} » commence par « à » ou « au(x) » : ${x.pronom === 'lui' ? 'un seul, donc « lui »' : 'plusieurs, donc « leur »'}.`
    : `« ${x.groupe} » suit le verbe sans « à » : choisis « le », « la » ou « les » selon le genre et le nombre.`;

const RAISONS: Record<Objet, string> = {
  le: 'un seul, au masculin, sans « à »',
  la: 'un seul, au féminin, sans « à »',
  les: 'plusieurs, sans « à »',
  lui: 'un seul, avec « à »',
  leur: 'plusieurs, avec « à »',
};
const etapeChoix = (x: Remplacement) => `Choisis « ${x.pronom} » : ${RAISONS[x.pronom]}.`;
const etapeRegard = (x: Remplacement) =>
  x.pronom === 'lui' || x.pronom === 'leur'
    ? `Regarde « ${x.groupe} » : il commence par « ${x.groupe.split(' ')[0] ?? ''} ».`
    : `Regarde « ${x.groupe} » : aucun « à » devant.`;

/** Le mot placé juste après `mot` dans la phrase, sans ponctuation. */
const motSuivant = (texte: string, mot: string): string => {
  const mots = texte.replace(/\.$/, '').split(' ');
  return at(mots, mots.indexOf(mot) + 1);
};

/** Les écritures justes d’une phrase reprise : le moment au début (avec ou sans virgule) ou à la fin. */
const reprisesJustes = (x: Reprise): string[] => {
  const bon = `${x.quand}, ${x.sujet} ${x.pronom} ${x.verbe}.`;
  const sujet = x.sujet.charAt(0).toUpperCase() + x.sujet.slice(1);
  const fin = `${sujet} ${x.pronom} ${x.verbe} ${x.quand.toLowerCase()}.`;
  return [bon, bon.replace(',', ''), fin].flatMap(ecritures);
};

function pronomsComplementsDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const [sujet, pronom, verbe] = rng.pick(MINI_PHRASES);
      const { answer, traps } = choice(rng, pronom, [
        { label: sujet, why: `« ${sujet} » dit qui fait l’action : c’est le pronom sujet.` },
        { label: verbe, why: `« ${verbe} » est le verbe.` },
      ]);
      return {
        prompt: `Dans « ${sujet} ${pronom} ${verbe}. », quel mot est un pronom complément ?`,
        answer,
        traps,
        hint: 'Trouve le verbe, puis le petit mot qui le complète.',
        steps: [
          `Trouve le verbe : « ${verbe} ».`,
          `Écarte « ${sujet} » : ce mot dit qui fait l’action.`,
          `Choisis **${pronom}**.`,
        ],
      };
    }
    case 2: {
      const p = rng.pick(MOTS_AMBIGUS);
      const bon = p.pronom ? P_COMPL : 'un déterminant';
      const suivant = motSuivant(p.texte, p.mot);
      const { answer, traps } = choice(rng, bon, [
        {
          label: p.pronom ? 'un déterminant' : P_COMPL,
          why: p.pronom
            ? `Un déterminant est devant un nom. Ici, « ${p.mot} » est devant un verbe.`
            : `Un pronom complément est devant un verbe. Ici, « ${p.mot} » est devant un nom.`,
        },
        { label: P_SUJET, why: `Ici, « ${p.mot} » ne fait pas l’action.` },
        { label: 'un nom', why: `« ${p.mot} » n’est pas un nom : on ne met pas de déterminant devant lui.` },
      ]);
      return {
        prompt: `Choisis la nature de « ${p.mot} » : « ${p.texte} »`,
        answer,
        traps,
        hint: 'Regarde le mot qui suit : est-ce un verbe ou un nom ?',
        steps: [
          `Regarde le mot placé juste après « ${p.mot} ».`,
          p.pronom
            ? `Remarque : « ${suivant} » est un verbe.`
            : `Remarque : « ${suivant} » est un nom. « ${p.mot} » l’accompagne.`,
          `Choisis **${bon}**.`,
        ],
      };
    }
    case 3: {
      const x = rng.pick(DIRECTS);
      return {
        prompt: `Remplace « ${x.groupe} » par un pronom : « ${phraseComplete(x)} »`,
        answer: { kind: 'cloze', parts: [`${x.sujet} `, ` ${x.verbe}.`], blanks: [saisie(x.pronom)] },
        hint: 'Le groupe est-il masculin ou féminin ? Y en a-t-il un ou plusieurs ?',
        traps: [],
        steps: [etapeRegard(x), etapeChoix(x), `Écris : **${phraseRemplacee(x)}**`],
      };
    }
    case 4: {
      if (rng.int(0, 2) === 0) {
        const choisis = OBJETS.map((o) => rng.pick([...DIRECTS, ...INDIRECTS].filter((x) => x.pronom === o)));
        const left = choisis.map((x) => `${x.verbe} ${x.groupe}`);
        const { right, pairs } = appariement(rng, [...OBJETS]);
        return {
          prompt: `Quel pronom remplace le complément ? Associe : ${left.join(' ; ')}.`,
          answer: { kind: 'match', left, right, pairs },
          hint: 'Regarde d’abord s’il y a « à » devant le groupe.',
          steps: [
            'Regarde si le groupe commence par « à », « au » ou « aux ».',
            'Sans « à », choisis le, la ou les. Avec « à », choisis lui ou leur.',
            `Associe : **${choisis.map((x) => `${x.groupe} → ${x.pronom}`).join(' ; ')}**.`,
          ],
        };
      }
      const x = rng.pick(rng.int(0, 3) === 0 ? DIRECTS : INDIRECTS);
      const accepted = ecritures(phraseRemplacee(x));
      return {
        prompt: `Écris la phrase en remplaçant « ${x.groupe} » par un pronom : « ${phraseComplete(x)} »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [`${x.sujet} ${x.verbe} ${x.pronom}.`, 'Le pronom complément se place avant le verbe.'],
          ...(x.pronom === 'leur'
            ? [[`${x.sujet} leurs ${x.verbe}.`, '« Leur » pronom ne prend jamais de s.'] as const]
            : []),
          ...OBJETS.map((o) => [phraseRemplacee(x, o), regle(x)] as const),
        ]),
        hint: 'Y a-t-il « à » devant le groupe ? Choisis, puis place le pronom.',
        steps: [etapeRegard(x), etapeChoix(x), `Place-le devant le verbe. Écris : **${phraseRemplacee(x)}**`],
      };
    }
    default: {
      const x = rng.pick(REPRISES);
      const ligne2 = `${x.quand}, ${x.sujet} ${x.verbe} ${x.groupe}.`;
      const bon = `${x.quand}, ${x.sujet} ${x.pronom} ${x.verbe}.`;
      const accepted = reprisesJustes(x);
      return {
        prompt: `Lis le texte. Réécris la ligne 2 avec un pronom à la place de « ${x.groupe} ».`,
        figure: document('Petit texte', [x.contexte, ligne2]),
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [`${x.quand}, ${x.sujet} ${x.verbe} ${x.pronom}.`, 'Le pronom complément se place avant le verbe.'],
          [ligne2, 'Tu as recopié la ligne : remplace le groupe répété.'],
          ...OBJETS.map((o) => [`${x.quand}, ${x.sujet} ${o} ${x.verbe}.`, regle(x)] as const),
        ]),
        hint: 'La ligne 1 t’aide pour le genre et le nombre. Cherche aussi « à ».',
        steps: [etapeRegard(x), etapeChoix(x), `Place le pronom devant le verbe : **${bon}**`],
      };
    }
  }
}

// ───────────────────────── 4. Variations du pronom personnel ─────────────────────────

const COI_VERBES: readonly string[] = VERBES_COI;
type Fonction = 'sujet' | 'complément d’objet direct' | 'complément d’objet indirect';
const FONCTIONS: readonly Fonction[] = ['sujet', 'complément d’objet direct', 'complément d’objet indirect'];

const ELIDEES: Readonly<Record<string, string>> = { je: 'j’', me: 'm’', te: 't’', le: 'l’', la: 'l’' };

const formeSelon = (f: Forme, fonction: Fonction) =>
  fonction === 'sujet' ? f.sujet : fonction === 'complément d’objet direct' ? f.cod : f.coi;

function variationsDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const pluriel = rng.int(0, 1) === 0;
      const bon = rng.pick(FORMES.filter((f) => f.pluriel === pluriel));
      // « vous » peut désigner une seule personne (politesse) : jamais proposé face à un singulier.
      const autres = pickN(
        rng,
        FORMES.filter((f) => f.pluriel !== pluriel && f.sujet !== 'vous'),
        2,
      );
      const nombre = pluriel ? 'pluriel' : 'singulier';
      const { answer, traps } = choice(
        rng,
        bon.sujet,
        autres.map((f) => ({
          label: f.sujet,
          why: `« ${f.sujet} » est au ${f.pluriel ? 'pluriel' : 'singulier'}.`,
        })),
      );
      return {
        prompt: `Quel pronom personnel est au ${nombre} ?`,
        answer,
        traps,
        hint: 'Le pluriel désigne plusieurs personnes. Le singulier en désigne une seule.',
        steps: [
          `Cherche le pronom qui désigne ${pluriel ? 'plusieurs personnes' : 'une seule personne'}.`,
          `Écarte ${autres.map((f) => `« ${f.sujet} »`).join(' et ')}.`,
          `Choisis **${bon.sujet}**.`,
        ],
      };
    }
    case 2: {
      const groupes = rng.shuffle([FORMES.slice(0, 2), FORMES.slice(2, 4), FORMES.slice(4, 6), FORMES.slice(6)]);
      const choisis = pickN(rng, groupes, 3).map((g) => rng.pick(g));
      const left = choisis.map((f) => f.sujet);
      const { right, pairs } = appariement(
        rng,
        choisis.map((f) => f.personne),
      );
      return {
        prompt: `Associe chaque pronom à sa personne : ${left.join(', ')}.`,
        answer: { kind: 'match', left, right, pairs },
        hint: 'La 1re personne parle, la 2e écoute. On parle de la 3e.',
        steps: [
          'Cherche qui parle : c’est la 1re personne.',
          'Cherche qui écoute : c’est la 2e. On parle de la 3e.',
          'Vérifie enfin le nombre : un seul ou plusieurs.',
          `Associe : **${choisis.map((f) => `${f.sujet} → ${f.personne}`).join(' ; ')}**.`,
        ],
      };
    }
    case 3: {
      // « nous » et « vous » ne changent pas : l’énoncé donnerait la réponse.
      const f = rng.pick(FORMES.filter((x) => x.cod !== x.sujet));
      const verbe = rng.pick([...VERBES_COD, ...VERBES_COI]);
      const indirect = COI_VERBES.includes(verbe);
      const bon = indirect ? f.coi : f.cod;
      const accepted = ecritures(bon);
      const construction = `${verbe} ${indirect ? 'à quelqu’un' : 'quelqu’un'}`;
      return {
        prompt: `Écris le pronom complément qui correspond à « ${f.sujet} » : « Mon voisin ___ ${verbe}. »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [f.sujet, `« ${f.sujet} » est la forme sujet. Ici, le pronom complète le verbe.`],
          [indirect ? f.cod : f.coi, `Regarde le verbe : on dit « ${construction} ».`],
        ]),
        hint: `Demande-toi : on dit « ${verbe} quelqu’un » ou « ${verbe} à quelqu’un » ?`,
        steps: [
          `Essaie la phrase « ${construction} ».`,
          `Remarque : le complément est ${indirect ? 'indirect, avec « à »' : 'direct, sans « à »'}.`,
          `Pour « ${f.sujet} », écris **${bon}**.`,
        ],
      };
    }
    case 4: {
      if (rng.int(0, 2) === 0) {
        const choisis = [0, 1, 2, 4, 6].map((i) => at(FORMES, i));
        const ordre = rng.shuffle(choisis);
        const left = ordre.map((f) => f.sujet);
        const { right, pairs } = appariement(
          rng,
          ordre.map((f) => f.coi),
        );
        return {
          prompt: `Associe le pronom sujet à sa forme complément indirect : ${left.join(', ')}.`,
          answer: { kind: 'match', left, right, pairs },
          hint: 'Dis la phrase « Mon ami … parle » avec chaque personne.',
          steps: [
            'Pars de la phrase « Mon ami … parle ».',
            'Mets dans le trou le complément de chaque personne.',
            `Associe : **${ordre.map((f) => `${f.sujet} → ${f.coi}`).join(' ; ')}**.`,
          ],
        };
      }
      const f = rng.pick(FORMES);
      const fonction = rng.pick(FONCTIONS);
      const bon = formeSelon(f, fonction);
      // Forme élidée devant une voyelle : « m’ », « t’ », « l’ » sont aussi justes.
      const elidee = ELIDEES[bon];
      // À la 3e personne, « se » (ou « s’ ») est aussi un pronom complément.
      const reflechi = fonction !== 'sujet' && f.personne.startsWith('3e') ? ['se', 's’'] : [];
      // « on » est aussi un pronom sujet de la 3e personne du singulier.
      const on = fonction === 'sujet' && f.sujet === 'il' ? ['on'] : [];
      const accepted = [bon, ...(elidee ? [elidee] : []), ...reflechi, ...on].flatMap(ecritures);
      const place = fonction === 'sujet' ? '' : ' (placé devant le verbe)';
      return {
        prompt: `Écris le pronom personnel : ${f.personne}, ${fonction}${place}.`,
        answer: { kind: 'text', accepted },
        traps: textTraps(
          accepted,
          FONCTIONS.map((x) => [formeSelon(f, x), `Cette forme a une autre fonction : ${x}.`] as const),
        ),
        hint: 'Trouve la personne et le nombre. Pense ensuite au rôle dans la phrase.',
        steps: [`Trouve la personne : ${f.personne}.`, `Pense au rôle : ${fonction}.`, `Écris **${bon}**.`],
      };
    }
    default: {
      const t = rng.pick(TRANSFORMATIONS);
      const accepted = ecritures(t.pluriel);
      const avant = t.singulier.replace(/\.$/, '').split(' ');
      const apres = t.pluriel.replace(/\.$/, '').split(' ');
      const passe = (i: number) => `Passe « ${at(avant, i)} » au pluriel : « ${at(apres, i)} ».`;
      return {
        prompt: 'Lis le texte. Dans la ligne 2, mets le sujet et le complément au pluriel. Réécris la phrase.',
        figure: document('Petit texte', [t.contexte, t.singulier]),
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [t.verbeOublie, 'Le sujet est au pluriel : le verbe doit s’accorder.'],
          [t.pronomOublie, 'Le complément doit aussi passer au pluriel.'],
          [t.singulier, 'Tu as recopié la phrase au singulier.'],
        ]),
        hint: 'Change trois choses : le pronom sujet, le pronom complément et le verbe.',
        steps: [passe(0), passe(1), `Mets le verbe au pluriel : « ${at(apres, 2)} ».`, `Écris : **${t.pluriel}**`],
      };
    }
  }
}

// ───────────────────────── 5. Mots variables et invariables ─────────────────────────

/** Mots d'exemple par classe, pour l'association (niveau 4). */
const CLASSES: readonly (readonly [string, readonly string[]])[] = [
  ['nom', ['chien', 'maison']],
  ['verbe', ['chante', 'dort']],
  ['préposition', ['dans', 'chez']],
  ['adverbe', ['souvent', 'toujours']],
  ['conjonction de subordination', ['lorsque', 'puisque']],
];

const whyVariable = (mot: string) => {
  const v = VARIABLES.find((x) => x.mot === mot);
  return v
    ? `« ${mot} » (${v.classe}) change : on trouve « ${v.autre} ».`
    : `« ${mot} » change selon le nombre, le genre ou la personne.`;
};

/** Le mot d’une phrase à accorder qui reste pareil au pluriel. */
const motFige = (a: Accord): string => a.trous.find(([s, p]) => s === p)?.[0] ?? '';

function variablesDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const bon = rng.pick(INVARIABLES);
      const autres = pickN(rng, VARIABLES.slice(0, 6), 2);
      const { answer, traps } = choice(
        rng,
        bon,
        autres.map((v) => ({ label: v.mot, why: whyVariable(v.mot) })),
      );
      return {
        prompt: 'Quel mot est invariable ?',
        answer,
        traps,
        hint: 'Essaie de mettre chaque mot au pluriel ou au féminin.',
        steps: [
          'Cherche le mot qui ne change jamais.',
          `Écarte ${autres.map((v) => `« ${v.mot} »`).join(' et ')} : ces mots changent.`,
          `Choisis **${bon}**.`,
        ],
      };
    }
    case 2: {
      const p = rng.pick(UN_INVARIABLE);
      const { answer, traps } = choice(
        rng,
        p.mot,
        p.autres.map((m) => ({ label: m, why: whyVariable(m) })),
      );
      return {
        prompt: `Dans « ${p.texte} », quel mot est invariable ?`,
        answer,
        traps,
        hint: 'Essaie de changer chaque mot : pluriel, féminin ou personne.',
        steps: [
          'Essaie de changer chaque mot, un par un.',
          `Observe ${p.autres.map((m) => `« ${m} »`).join(', ')} : ces mots peuvent changer.`,
          `Choisis **${p.mot}**.`,
        ],
      };
    }
    case 3: {
      const a = rng.pick(ACCORDS);
      return {
        prompt: `Mets au pluriel et complète : « ${a.singulier} »`,
        answer: { kind: 'cloze', parts: a.parts, blanks: a.trous.map(([, forme]) => saisie(forme)) },
        traps: [],
        hint: 'Certains mots changent au pluriel, un autre reste pareil.',
        steps: [
          'Mets au pluriel chaque mot qui peut changer.',
          `Garde « ${motFige(a)} » tel quel.`,
          `Écris : **${a.trous.map(([s, p]) => `${s} → ${p}`).join(' ; ')}**.`,
        ],
      };
    }
    case 4: {
      if (rng.int(0, 1) === 0) {
        const choisis = rng.shuffle(CLASSES).map(([classe, mots]) => [rng.pick(mots), classe] as const);
        const left = choisis.map(([mot]) => mot);
        const { right, pairs } = appariement(
          rng,
          choisis.map(([, c]) => c),
        );
        return {
          prompt: `Associe chaque mot à sa classe : ${left.join(', ')}.`,
          answer: { kind: 'match', left, right, pairs },
          hint: 'Repère d’abord les mots qui changent, puis ceux qui ne changent jamais.',
          steps: [
            'Repère les mots qui changent : le nom et le verbe.',
            'Trie les autres : préposition, adverbe ou conjonction.',
            `Associe : **${choisis.map(([m, c]) => `${m} → ${c}`).join(' ; ')}**.`,
          ],
        };
      }
      const a = rng.pick(ACCORDS);
      const remplir = (formes: readonly string[]) => a.parts.map((part, i) => part + (formes[i] ?? '')).join('');
      const bon = remplir(a.trous.map(([, p]) => p));
      // Le groupe placé après le mot invariable peut rester au singulier (« dans la cour »).
      const fin = a.singulier.split(` ${motFige(a)}`)[1] ?? '';
      const finSingulier = remplir(a.trous.map(([, p]) => p)).slice(0, -(a.parts.at(-1) ?? '').length) + fin;
      const accepted = [...new Set([bon, finSingulier].flatMap(ecritures))];
      return {
        prompt: `Écris au pluriel : « ${a.singulier} »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [a.singulier, 'Tu as recopié la phrase au singulier.'],
          [
            remplir(a.trous.map(([s, p], i) => (i === 2 ? s : p))),
            'Le verbe doit s’accorder avec le sujet au pluriel.',
          ],
          // Seulement si l’erreur est plausible : « souvents », pas « danss ».
          ...a.trous
            .filter(([s]) => !s.endsWith('s') && (INVARIABLES as readonly string[]).includes(s))
            .map(
              ([s]) =>
                [bon.replace(new RegExp(` ${s}(?=[ .])`), ` ${s}s`), 'Un mot invariable ne prend pas de s.'] as const,
            ),
          [
            remplir(a.trous.map(([s, p], i) => (i === 0 ? s : p))),
            'Au pluriel, le nom et son adjectif changent tous les deux.',
          ],
        ]),
        hint: 'Le déterminant, le nom, l’adjectif et le verbe changent. Un mot reste pareil.',
        steps: [
          'Mets les déterminants, le nom et l’adjectif au pluriel.',
          `Mets le verbe au pluriel. Garde « ${motFige(a)} » pareil.`,
          `Écris : **${bon}**`,
        ],
      };
    }
    default: {
      const lignes = troisLignes(rng, LIGNES_INVARIABLES);
      const n = total(lignes);
      return {
        prompt: 'Lis le texte. Combien de mots invariables comptes-tu ?',
        figure: document(
          'Petit texte',
          lignes.map((l) => l.texte),
        ),
        answer: num(n),
        traps: numTraps(r(n), [
          [lignes.filter((l) => l.n > 0).length, 'Une même ligne peut avoir plusieurs mots invariables.'],
          [n + 1, 'Vérifie : un déterminant, un adjectif ou un verbe change. Ne le compte pas.'],
          [n - 1, 'Tu en as oublié un : cherche prépositions, adverbes et conjonctions.'],
        ]),
        hint: 'Cherche les prépositions, les adverbes et les conjonctions.',
        steps: etapesDecompte(lignes, INVARIABLES, n),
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
  readonly sens: Sens;
  /** Sources des articles du dictionnaire cités dans les faits du chapitre CM1 (adverbes). */
  readonly dictionnaire?: readonly string[];
  readonly generate: Skill['generate'];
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
    sources: [...sourcesDeCm2(n.factId, ...n.faits), ...(n.dictionnaire ?? []).map((id) => faitNature(id).source)],
  },
  generate: n.generate,
});

export const FCM2_NATURE: readonly Skill[] = [
  skill({
    id: 'fcm2-prepositions',
    title: 'Les prépositions',
    memo: [
      'Une **préposition** est un petit mot **invariable** qui ouvre un groupe.',
      'Elle peut avoir un seul mot ou plusieurs, comme « à côté de ».',
      'Elle précise un lien, comme le lieu, le temps, la cause ou le but.',
    ],
    sens: SENS_NATURE_CM2.prepositions,
    factId: 'prepositions',
    faits: [
      'preposition-locution-plusieurs',
      'preposition-locution-exemples',
      'preposition-invariable',
      'preposition-place',
      'preposition-frequentes',
      'preposition-locution',
      'preposition-lieu',
      'preposition-temps',
      'preposition-cause',
      'preposition-but',
      'preposition-opposition',
    ],
    generate: prepositionsDraft,
  }),
  skill({
    id: 'fcm2-conjonctions-subordination',
    title: 'Conjonctions de subordination',
    memo: [
      'Une **conjonction de subordination** ouvre une **proposition subordonnée** et ne change jamais.',
      'Dans « Elle travaille quand il fait jour », « quand » ouvre la subordonnée.',
      'La conjonction peut dire le temps, la cause, le but, l’**hypothèse** ou la **concession**.',
    ],
    sens: SENS_NATURE_CM2.subordination,
    factId: 'subordination',
    faits: [
      'subordination-exemple',
      'subordination-definition',
      'subordination-incluse',
      'subordination-temps',
      'subordination-cause',
      'subordination-but',
      'subordination-concession',
      'subordination-hypothese',
      'coordination',
    ],
    generate: subordinationDraft,
  }),
  skill({
    id: 'fcm2-pronoms-complements',
    title: 'Pronoms personnels compléments',
    memo: [
      'Un **pronom personnel complément** complète le verbe et se place souvent devant lui.',
      'Sans « à », prends le, la ou les : « Alice la voit ».',
      'Avec « à », prends lui ou leur, sans « s » : « Alice leur parle ».',
    ],
    sens: SENS_NATURE_CM2.pronomsComplements,
    factId: 'pronoms-objet',
    faits: ['cod-exemple', 'coi-exemple', 'deux-types', 'cod', 'coi', 'antecedent', 'leur-invariable'],
    generate: pronomsComplementsDraft,
  }),
  skill({
    id: 'fcm2-variations-pronom',
    title: 'Les variations du pronom personnel',
    memo: [
      'Le **pronom personnel** change avec la **personne**, le **genre**, le **nombre** et la **fonction**.',
      'Sujet : je, tu, il, elle, nous, vous, ils, elles.',
      '« Nous » est sujet dans « Nous parlons », complément dans « Alice nous dérange ».',
    ],
    sens: SENS_NATURE_CM2.variations,
    factId: 'variations',
    faits: ['sujet-exemple', 'complement-exemple', 'formes-variables', 'sujets', 'nous-vous', 'me-te', 'cod', 'coi'],
    generate: variationsDraft,
  }),
  skill({
    id: 'fcm2-mots-variables',
    title: 'Mots variables et invariables',
    memo: [
      'Un mot **variable** change : déterminant, nom, adjectif, **pronom personnel** ou verbe.',
      'Un mot **invariable** reste pareil : préposition, **adverbe** ou conjonction.',
      'Pour tester un mot, essaie le pluriel, le féminin ou une autre personne.',
    ],
    sens: SENS_NATURE_CM2.motsVariables,
    factId: 'classes-variables',
    faits: [
      'verbe-varie',
      'adverbe-invariable',
      'coordination-invariable',
      'prepositions-invariables',
      'subordination-definition',
      'subordination-temps',
      'subordination-cause',
    ],
    dictionnaire: ['toujours', 'souvent', 'hier', 'demain', 'tres', 'beaucoup'],
    generate: variablesDraft,
  }),
];
