import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import {
  aChoisir,
  aEcrire,
  aRelier,
  completer,
  ecritures,
  notion,
  qcm,
  relier,
  saisie,
  texte,
} from './grammaire-5e-outils.ts';
import { at, pickN } from './outils.ts';
import { sansAccent } from './outils-5e.ts';
import type { Fait } from './phrases.donnees.ts';
import {
  AFFIXES,
  ANTONYMIES,
  ARTICLES,
  AUTRES_BASES,
  AUTRES_ENTREES,
  AUTRES_FORMES,
  BASES_A_ECRIRE,
  CHAMPS_LIES,
  COMPOSES,
  CONSTRUITS,
  DERIVES,
  ECRIT_DANS,
  ELEMENTS,
  EMPRUNTS,
  FABRIQUES,
  FAIT_LAVEMENT,
  FORMES_NOUVELLES,
  LECTURES,
  PARONYMES,
  PHRASES_DERIVES,
  POLYSEMIES,
  RANGEMENTS,
  SAVANTS,
  SENS_NOUVEAUX,
  SENS_VOCABULAIRE_5E,
  SIMPLES,
  SYNONYMIES,
  VERBES,
  VERBES_DIFFICILES,
  faitVocabulaire5e,
  type Derive,
  type Lien,
  type Relation,
  type SensNouveau,
  type Verbe,
} from './vocabulaire-5e.donnees.ts';
import { MOTS_COMPOSES } from './vocabulaire-6e.donnees.ts';

/**
 * Chapitre « Vocabulaire » (5e). Programme de français du cycle 4 (arrêté du 18 février 2026), cinquième :
 * enrichir son vocabulaire, relations entre les mots, formation des mots et néologisme.
 */

/** Faits d'une notion : celui du programme d'abord, puis tous les faits cités par ses banques. */
const faits = (programme: string, ...ids: readonly string[]): readonly Fait[] =>
  [`v5-prog-${programme}`, ...ids].map(faitVocabulaire5e);
const idsDe = (...banques: readonly (readonly { readonly faitId: string }[])[]): string[] =>
  banques.flatMap((b) => b.map((x) => x.faitId));

/** La notion ne porte pas sur les accents : chaque écriture est aussi reconnue sans eux. */
const sansExigerAccents = (...mots: readonly string[]) => ecritures(...mots.flatMap((m) => [m, sansAccent(m)]));

const LETTRES = ['A', 'B', 'C'];

// ───────────────────────── 1. Sens d'un mot et dictionnaire ─────────────────────────

const WHY_CONJUGUE = 'Ce mot est conjugué : le dictionnaire range le verbe à l’infinitif.';
const WHY_PARTICIPE = 'C’est un participe passé, pas l’infinitif du verbe.';
const ETAPES_ENTREE = [
  'Repère le verbe et demande-toi quelle action il exprime.',
  'Mets-le à l’infinitif : dis « il faut… » devant lui.',
];

function entreeChoisie(rng: Rng): QuestionDraft {
  const v = rng.pick(VERBES);
  return qcm(
    rng,
    v.infinitif,
    [
      [v.forme, WHY_CONJUGUE],
      [v.participe, WHY_PARTICIPE],
    ],
    {
      prompt: `Choisis la forme sous laquelle le dictionnaire range le verbe « ${v.forme} ».`,
      hint: 'Cherche la forme qui ne dit ni la personne ni le temps.',
      etapes: ETAPES_ENTREE,
    },
  );
}

function sensEnContexte(rng: Rng): QuestionDraft {
  const a = rng.pick(ARTICLES);
  const s = rng.pick(a.sens);
  return qcm(
    rng,
    s.definition,
    a.sens
      .filter((x) => x !== s)
      .map((x) => [x.definition, `Ce sens convient à une autre phrase : « ${x.phrase} »`] as const),
    {
      prompt: `Choisis le sens du mot « ${a.mot} » dans la phrase.`,
      figure: texte([s.phrase], 'La phrase'),
      hint: 'Lis les mots voisins : ils orientent le sens.',
      etapes: [
        `Relis la phrase et repère les mots proches de « ${a.mot} ».`,
        'Essaie chaque sens à la place du mot, puis garde celui qui va.',
      ],
    },
  );
}

function entreeEcrite(rng: Rng): QuestionDraft {
  const v: Verbe = rng.pick([...VERBES, ...VERBES_DIFFICILES]);
  return saisie(
    sansExigerAccents(v.infinitif),
    [
      [v.forme, WHY_CONJUGUE],
      [v.participe, WHY_PARTICIPE],
    ],
    {
      prompt: `Écris le mot à chercher dans le dictionnaire pour comprendre « ${v.forme} ».`,
      figure: texte([v.phrase], 'La phrase'),
      hint: 'Le dictionnaire ne range pas les formes conjuguées.',
      etapes: ETAPES_ENTREE,
    },
  );
}

const alphabetique = (mots: readonly string[]) => [...mots].sort((x, y) => x.localeCompare(y, 'fr'));

function rangement(rng: Rng): QuestionDraft {
  const groupe = rng.pick(RANGEMENTS);
  const mots = pickN(rng, groupe, 5);
  const juste = alphabetique(mots);
  let items = rng.shuffle(mots);
  if (items.every((x, i) => x === juste[i])) items = items.toReversed();
  return {
    prompt: 'Range ces mots dans l’ordre où le dictionnaire les présente.',
    answer: { kind: 'order', items, correct: juste.map((m) => items.indexOf(m)) },
    figure: texte([items.join(' · ')], 'Les mots à ranger'),
    hint: 'Quand deux débuts sont pareils, compare la lettre suivante.',
    steps: [
      'Compare la première lettre de chaque mot.',
      'Compare ensuite la lettre suivante pour les mots qui commencent pareil.',
      `Range ainsi : **${juste.join(', ')}**.`,
    ],
    traps: [],
    targetSeconds: 90,
  };
}

function lectureComplete(rng: Rng): QuestionDraft {
  const l = rng.pick(LECTURES);
  const sens = rng.shuffle(l.sens);
  return completer(
    [
      aChoisir(`Sens de « ${l.mot} » :`, sens, l.sens[0]),
      aEcrire(
        `Entrée du dictionnaire pour « ${l.verbe.forme} » :`,
        ...sansExigerAccents(l.verbe.infinitif, ...(AUTRES_ENTREES[l.verbe.infinitif] ?? [])),
      ),
    ],
    {
      prompt: `Lis le texte, puis trouve le sens de « ${l.mot} » et l’entrée du verbe.`,
      figure: texte([l.texte]),
      hint: 'Sers-toi des phrases autour du mot.',
      etapes: [
        `Relis le texte et cherche les indices autour de « ${l.mot} ».`,
        'Mets ensuite le verbe demandé à l’infinitif.',
      ],
    },
  );
}

function dictionnaireDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return entreeChoisie(rng);
    case 2:
      return sensEnContexte(rng);
    case 3:
      return entreeEcrite(rng);
    case 4:
      return rangement(rng);
    default:
      return lectureComplete(rng);
  }
}

// ───────────────────────── 2. Relations de sens ─────────────────────────

const NOMS_RELATIONS: Readonly<Record<Relation, string>> = {
  synonymes: 'des synonymes',
  antonymes: 'des antonymes',
  champ: 'un même champ lexical',
  polysemie: 'un mot polysémique',
};
const WHY_RELATION: Readonly<Record<Relation, string>> = {
  synonymes: 'Des synonymes ont un sens voisin : ce n’est pas le cas ici.',
  antonymes: 'Des antonymes ont des sens opposés : ici, rien ne les oppose.',
  champ: 'Un champ lexical réunit des mots d’un même thème, sans dire la même chose.',
  polysemie: 'La polysémie concerne un seul mot qui a plusieurs sens.',
};
const SIMPLES_RELATIONS = ['synonymes', 'antonymes', 'champ'] as const;
const BANQUE: Readonly<Record<Relation, readonly Lien[]>> = {
  synonymes: SYNONYMIES,
  antonymes: ANTONYMIES,
  champ: CHAMPS_LIES,
  polysemie: POLYSEMIES,
};

/** Des synonymes ou des antonymes touchent au même thème : la relation demandée est la plus précise. */
const pourquoiPas = (propose: Relation, juste: Relation) =>
  propose === 'champ' && (juste === 'synonymes' || juste === 'antonymes')
    ? `Ces mots partagent un thème, mais un lien plus précis les unit : ce sont ${NOMS_RELATIONS[juste]}.`
    : WHY_RELATION[propose];

const couple = (l: Lien) => (l.relation === 'polysemie' ? `« ${l.a} » (deux emplois)` : `« ${l.a} » et « ${l.b} »`);

const ETAPES_RELATION = [
  'Compare le sens dans les deux emplois, sans te fier à la forme.',
  'Cherche : sens voisins (synonymes), opposés (antonymes), thème commun (champ lexical) ?',
];
const ETAPES_POLYSEMIE = [
  'Remarque que c’est le même mot dans les deux emplois.',
  'Compare ses deux sens : un mot à plusieurs sens est polysémique.',
];

function nommer(rng: Rng, relations: readonly Relation[], avecPhrases: boolean): QuestionDraft {
  const relation = rng.pick(relations);
  const l = rng.pick(BANQUE[relation]);
  return qcm(
    rng,
    NOMS_RELATIONS[relation],
    relations.filter((r) => r !== relation).map((r) => [NOMS_RELATIONS[r], pourquoiPas(r, relation)] as const),
    {
      prompt: `Choisis la relation la plus précise entre ${couple(l)}.`,
      ...(avecPhrases ? { figure: texte([...l.phrases], 'Les phrases') } : {}),
      hint: 'Demande-toi si les sens se rapprochent, s’opposent ou partagent un thème.',
      etapes: relation === 'polysemie' ? ETAPES_POLYSEMIE : ETAPES_RELATION,
    },
  );
}

const ECRITURES_RELATION: Readonly<Record<(typeof SIMPLES_RELATIONS)[number], readonly string[]>> = {
  synonymes: ['synonymes', 'synonyme', 'des synonymes', 'synonymie', 'la synonymie'],
  antonymes: [
    'antonymes',
    'antonyme',
    'des antonymes',
    'antonymie',
    'l’antonymie',
    'contraires',
    'contraire',
    'des contraires',
  ],
  champ: [
    'champ lexical',
    'un champ lexical',
    'le champ lexical',
    'même champ lexical',
    'un même champ lexical',
    'le même champ lexical',
  ],
};

function ecrireRelation(rng: Rng): QuestionDraft {
  const relation = rng.pick(SIMPLES_RELATIONS);
  const l = rng.pick(BANQUE[relation]);
  const autres = SIMPLES_RELATIONS.filter((r) => r !== relation);
  return saisie(
    ecritures(...ECRITURES_RELATION[relation]),
    autres.flatMap((r) => ECRITURES_RELATION[r].slice(0, 2).map((m) => [m, pourquoiPas(r, relation)] as const)),
    {
      prompt: `Écris le nom de la relation la plus précise entre ${couple(l)}.`,
      figure: texte([...l.phrases], 'Les phrases'),
      hint: 'Trois noms sont possibles : sens voisins, sens opposés ou thème commun.',
      etapes: ['Donne le sens de chaque mot avec tes propres mots.', ETAPES_RELATION[1] ?? ''],
    },
  );
}

function relierSens(rng: Rng): QuestionDraft {
  const relation = rng.pick(['synonymes', 'antonymes'] as const);
  const liste = pickN(rng, BANQUE[relation], 5);
  const uniques = liste.filter((l, i) => liste.findIndex((x) => x.a === l.a || x.b === l.b) === i);
  const nom = relation === 'synonymes' ? 'synonyme' : 'antonyme';
  return relier(
    rng,
    uniques.map((l) => ({ gauche: l.a, droite: l.b, cle: l.a })),
    {
      prompt: `Relie chaque mot à son ${nom}.`,
      figure: aRelier(uniques.map((l) => l.a)),
      hint:
        relation === 'synonymes' ? 'Cherche le mot qui pourrait le remplacer.' : 'Cherche le mot qui dit l’inverse.',
      etapes: [
        'Commence par les mots que tu connais le mieux.',
        'Vérifie chaque paire en l’employant dans une phrase.',
      ],
    },
  );
}

function texteRelations(rng: Rng): QuestionDraft {
  const choisies = pickN(rng, ['synonymes', 'antonymes', 'champ', 'polysemie'] as const, 3);
  const liens = choisies.map((r) => rng.pick(BANQUE[r]));
  const options = Object.values(NOMS_RELATIONS);
  return completer(
    liens.map((l, i) => aChoisir(`Passage ${at(LETTRES, i)}, ${couple(l)} :`, options, NOMS_RELATIONS[l.relation])),
    {
      prompt: 'Lis les trois passages, puis nomme la relation la plus précise de chaque paire.',
      figure: texte(liens.map((l, i) => `(${at(LETTRES, i)}) ${l.phrases.join(' ')}`)),
      hint: 'Un même mot répété avec deux sens ne forme pas une paire de synonymes.',
      etapes: ['Repère les mots comparés dans chaque passage.', 'Compare leurs sens dans les deux phrases.'],
    },
  );
}

function sensDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return nommer(rng, SIMPLES_RELATIONS, false);
    case 2:
      return nommer(rng, ['synonymes', 'antonymes', 'champ', 'polysemie'], true);
    case 3:
      return ecrireRelation(rng);
    case 4:
      return relierSens(rng);
    default:
      return texteRelations(rng);
  }
}

// ───────────────────────── 3. Relations de forme ─────────────────────────

const WHY_FAMILLE = 'Ce mot n’a pas le même radical : il ne vient pas du mot de départ.';

function memeFamille(rng: Rng): QuestionDraft {
  const d = rng.pick(DERIVES);
  const autres = pickN(
    rng,
    DERIVES.filter((x) => x.base !== d.base && x.formation === 'suffixe'),
    2,
  );
  return qcm(
    rng,
    d.mot,
    autres.map((x) => [x.mot, WHY_FAMILLE] as const),
    {
      prompt: `Choisis le mot de la même famille que « ${d.base} ».`,
      hint: 'Cherche le mot qui garde le radical et un lien de sens.',
      etapes: [
        `Garde en tête les lettres de « ${d.base} » : c’est le radical à retrouver.`,
        `Cherche-les dans chaque proposition, puis vérifie que le sens parle de « ${d.base} ».`,
      ],
    },
  );
}

const NOMS_FORMATIONS = {
  simple: 'un mot simple',
  prefixe: 'un mot dérivé avec un préfixe',
  suffixe: 'un mot dérivé avec un suffixe',
  compose: 'un mot composé',
} as const;
type Forme = keyof typeof NOMS_FORMATIONS;
const WHY_FORMATION: Readonly<Record<Forme, string>> = {
  simple: 'Un mot simple n’a ni préfixe ni suffixe, et n’associe pas deux mots.',
  prefixe: 'Un préfixe se place avant le radical : rien n’est ajouté devant ici.',
  suffixe: 'Un suffixe se place après le radical : rien n’est ajouté derrière ici.',
  compose: 'Un mot composé réunit plusieurs mots.',
};

function typeDeMot(rng: Rng): QuestionDraft {
  const formation = rng.pick(['simple', 'prefixe', 'suffixe', 'compose'] as const);
  const derives = DERIVES.filter((d) => d.formation === formation);
  const mot =
    formation === 'simple' ? rng.pick(SIMPLES) : formation === 'compose' ? rng.pick(COMPOSES) : rng.pick(derives).mot;
  return qcm(
    rng,
    NOMS_FORMATIONS[formation],
    (Object.keys(NOMS_FORMATIONS) as Forme[])
      .filter((f) => f !== formation)
      .map((f) => [NOMS_FORMATIONS[f], WHY_FORMATION[f]] as const),
    {
      prompt: `Choisis la description qui convient au mot « ${mot} ».`,
      hint: 'Essaie de couper le mot en morceaux.',
      etapes: [`Cherche dans « ${mot} » un mot que tu connais.`, 'Regarde ce qui est ajouté avant, après ou à côté.'],
    },
  );
}

function motDeBase(rng: Rng): QuestionDraft {
  const d = rng.pick(BASES_A_ECRIRE);
  const bout = d.formation === 'prefixe' ? 'au début' : 'à la fin';
  return saisie(
    sansExigerAccents(d.base),
    [
      [d.mot, 'Tu as recopié le mot dérivé : retire ce qui est ajouté.'],
      [d.ajout.replaceAll('-', ''), 'C’est le morceau ajouté, pas le mot de départ.'],
    ],
    {
      prompt: `Écris le mot à partir duquel « ${d.mot} » est formé.`,
      hint: 'Enlève le préfixe ou le suffixe, puis cherche un mot qui existe.',
      etapes: [
        `Repère dans « ${d.mot} » le morceau « ${d.ajout} », ajouté ${bout}.`,
        'Enlève-le : écris le mot qui reste, complété si besoin pour exister seul.',
      ],
    },
  );
}

function relierFamilles(rng: Rng): QuestionDraft {
  const cinq = pickN(rng, DERIVES, 5);
  const uniques = cinq.filter((d, i) => cinq.findIndex((x) => x.base === d.base) === i);
  return relier(
    rng,
    uniques.map((d) => ({ gauche: d.mot, droite: d.base, cle: d.mot })),
    {
      prompt: 'Relie chaque mot dérivé au mot dont il est formé.',
      figure: aRelier(uniques.map((d) => d.mot)),
      hint: 'Le radical se retrouve dans les deux mots.',
      etapes: [
        'Enlève le début ou la fin ajoutés : dans « refaire », enlève « re- », il reste « faire ».',
        'Associe ce qui reste au mot de la colonne de droite, puis vérifie que les sens se lient.',
      ],
    },
  );
}

const FAMILLE = 'même famille';
const PARONYMIE = 'paronymes';

function comparerFormes(rng: Rng): QuestionDraft {
  const cible = rng.pick(BASES_A_ECRIRE);
  const [x, y] = pickN(
    rng,
    DERIVES.filter((d) => d !== cible),
    2,
  );
  if (!x || !y) throw new RangeError('banque trop petite');
  const p = rng.pick(PARONYMES);
  const phrasesDe = (d: Derive) => PHRASES_DERIVES[d.mot] ?? ['', ''];
  const lignes = rng.shuffle([
    ...[x, y].map((d) => ({ mots: [d.base, d.mot] as const, phrases: phrasesDe(d), lien: FAMILLE })),
    { mots: [p.a, p.b] as const, phrases: p.phrases, lien: PARONYMIE },
  ]);
  return completer(
    [
      ...lignes.map((l, i) =>
        aChoisir(`Ligne ${i + 1}, « ${l.mots[0]} » et « ${l.mots[1]} » :`, [FAMILLE, PARONYMIE], l.lien),
      ),
      aEcrire(`Mot de départ de « ${cible.mot} » :`, ...sansExigerAccents(cible.base)),
    ],
    {
      prompt: `Lis les lignes, nomme chaque relation, puis écris le mot de départ de « ${cible.mot} ».`,
      figure: texte(lignes.map((l) => l.phrases.join(' '))),
      hint: 'Des paronymes se ressemblent, mais leur origine et leur sens diffèrent.',
      etapes: ['Compare le sens des deux mots de chaque ligne.', 'Vérifie que l’un est bien formé sur l’autre.'],
    },
  );
}

function formeDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return memeFamille(rng);
    case 2:
      return typeDeMot(rng);
    case 3:
      return motDeBase(rng);
    case 4:
      return relierFamilles(rng);
    default:
      return comparerFormes(rng);
  }
}

// ───────────────────────── 4. Préfixes et suffixes ─────────────────────────

const sensAffixe = (affixe: string) => {
  const a = AFFIXES.find((x) => x.affixe === affixe);
  if (!a) throw new RangeError(`affixe inconnu : ${affixe}`);
  return a;
};

function sensDUnAffixe(rng: Rng): QuestionDraft {
  const m = rng.pick(CONSTRUITS);
  const a = sensAffixe(m.affixe);
  const autres = pickN(
    rng,
    AFFIXES.filter((x) => x.genre === a.genre && x.sens !== a.sens),
    2,
  );
  return qcm(
    rng,
    a.sens,
    autres.map((x) => [x.sens, `Ce sens est celui de « ${x.affixe} ».`] as const),
    {
      prompt: `Choisis le sens du ${a.genre} « ${a.affixe} » dans « ${m.mot} ».`,
      hint: 'Compare le mot avec son radical.',
      etapes: [`Repère le radical : il vient de « ${m.base} ».`, 'Demande-toi ce que le morceau ajoute au sens.'],
    },
  );
}

function sensDUnMot(rng: Rng): QuestionDraft {
  const m = rng.pick(CONSTRUITS);
  return qcm(
    rng,
    m.sens,
    m.faux.map(
      (f) =>
        [
          f,
          `Dans « ${m.mot} », « ${m.affixe} » veut dire « ${sensAffixe(m.affixe).sens} » : ajoute ce sens à « ${m.base} ».`,
        ] as const,
    ),
    {
      prompt: `Choisis le sens du mot « ${m.mot} ».`,
      hint: 'Découpe le mot : un morceau et un radical.',
      etapes: [`Coupe « ${m.mot} » pour retrouver « ${m.affixe} ».`, `Ajoute le sens de ce morceau à « ${m.base} ».`],
    },
  );
}

function fabriquer(rng: Rng): QuestionDraft {
  const f = rng.pick(FABRIQUES);
  const a = sensAffixe(f.affixe);
  const pool = rng.shuffle([
    f.affixe,
    ...pickN(
      rng,
      AFFIXES.filter((x) => x.genre === a.genre && x !== a),
      2,
    ).map((x) => x.affixe),
  ]);
  return saisie(
    sansExigerAccents(f.mot),
    f.pieges.map((p) => [p, `Il faut le morceau qui veut dire « ${a.sens} ». Vérifie ensuite l’écriture.`] as const),
    {
      prompt: `Écris un seul mot qui veut dire « ${f.definition} », formé sur « ${f.base} » avec un des ${a.genre}s proposés.`,
      figure: texte([pool.join('   ')], `Les ${a.genre}s proposés`),
      hint: 'Cherche d’abord le sens de chaque morceau proposé.',
      etapes: [
        'Donne le sens de chaque morceau proposé.',
        `Ajoute celui qui convient à « ${f.base} », au bon endroit.`,
      ],
    },
  );
}

function relierAffixes(rng: Rng): QuestionDraft {
  const cinq = pickN(rng, AFFIXES, 5);
  return relier(
    rng,
    cinq.map((a) => ({ gauche: a.affixe, droite: a.sens, cle: a.affixe, resume: a.court })),
    {
      prompt: 'Relie chaque préfixe ou suffixe à son sens.',
      figure: aRelier(cinq.map((a) => a.affixe)),
      hint: 'Pense à un mot que tu connais pour chaque morceau.',
      etapes: ['Trouve un mot formé avec chaque morceau.', 'Donne le sens de ce mot, puis repère ce qui s’ajoute.'],
    },
  );
}

function inventer(rng: Rng): QuestionDraft {
  const [a, b] = pickN(rng, CONSTRUITS, 2);
  if (!a || !b) throw new RangeError('banque trop petite');
  const f = rng.pick(FABRIQUES.filter((x) => x.mot !== a.mot && x.mot !== b.mot));
  const choix = (m: typeof a) => rng.shuffle([m.sens, ...m.faux.slice(0, 2)]);
  return completer(
    [
      aChoisir(`Sens de « ${a.mot} » :`, choix(a), a.sens),
      aChoisir(`Sens de « ${b.mot} » :`, choix(b), b.sens),
      aEcrire(`Un seul mot pour « ${f.definition} » :`, ...sansExigerAccents(f.mot, ...(f.sansListe ?? []))),
    ],
    {
      prompt: `Lis le texte, donne le sens de deux mots, puis fabrique un mot sur « ${f.base} ».`,
      figure: texte([a.phrase, b.phrase]),
      hint: 'Découpe chaque mot avant de répondre.',
      etapes: ['Coupe chaque mot en morceaux.', 'Assemble le sens des morceaux, puis écris le mot demandé.'],
    },
  );
}

function affixesDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return sensDUnAffixe(rng);
    case 2:
      return sensDUnMot(rng);
    case 3:
      return fabriquer(rng);
    case 4:
      return relierAffixes(rng);
    default:
      return inventer(rng);
  }
}

// ───────────────────────── 5. Étymologie et emprunts ─────────────────────────

const ecritDans = (mot: string, element: string) => ECRIT_DANS[mot] ?? element;

function sensElement(rng: Rng): QuestionDraft {
  const e = rng.pick(ELEMENTS);
  const autres = pickN(
    rng,
    ELEMENTS.filter((x) => x !== e),
    2,
  );
  return qcm(
    rng,
    e.sens,
    autres.map((x) => [x.sens, `Ce sens est celui de l’élément « ${x.element} ».`] as const),
    {
      prompt: `Choisis le sens de « ${ecritDans(e.mot, e.element)} » dans « ${e.mot} ».`,
      hint: `Pense à ce que désigne « ${e.mot} ».`,
      etapes: [
        `Repère « ${ecritDans(e.mot, e.element)} » au début de « ${e.mot} » : cet élément vient du ${e.langue}.`,
        `Il est aussi dans « ${e.autre} » : un élément ancien apporte son idée à chaque mot. Cherche l’idée commune.`,
      ],
    },
  );
}

function langueDEmprunt(rng: Rng): QuestionDraft {
  const e = rng.pick(EMPRUNTS);
  const langues = [...new Set(EMPRUNTS.map((x) => x.langue))].filter((l) => l !== e.langue);
  const voisins = EMPRUNTS.filter((x) => x.langue === e.langue && x !== e);
  const voisin = voisins.length > 0 ? rng.pick(voisins) : undefined;
  return qcm(
    rng,
    e.langue,
    pickN(rng, langues, 3).map((l) => {
      const autre = rng.pick(EMPRUNTS.filter((x) => x.langue === l));
      return [l, `Cette langue a donné « ${autre.mot} », mais pas « ${e.mot} ».`] as const;
    }),
    {
      prompt: `Choisis la langue à laquelle le français a emprunté « ${e.mot} ».`,
      figure: texte([e.phrase], 'La phrase'),
      hint: 'Pense au pays que ce mot évoque, et à sa sonorité.',
      etapes: [
        `Observe la forme d’origine : ${e.origine}. Le français l’a empruntée, puis souvent adaptée.`,
        voisin
          ? `La même langue a aussi donné « ${voisin.mot} », venu de ${voisin.origine}. Demande-toi où l’on parle ainsi.`
          : 'Lis cette forme à voix haute : sa sonorité aide à retrouver la langue qui l’a prêtée.',
      ],
    },
  );
}

function ecrireElement(rng: Rng): QuestionDraft {
  const e = rng.pick(ELEMENTS);
  const ecrit = ecritDans(e.mot, e.element);
  return saisie(
    sansExigerAccents(ecrit, `${ecrit}-`, e.element, `${e.element}-`, ...(AUTRES_FORMES[e.mot] ?? [])),
    [
      [e.mot, 'Tu as recopié le mot entier : garde seulement l’élément.'],
      [e.mot.slice(ecrit.length), 'C’est l’autre partie du mot.'],
    ],
    {
      prompt: `Dans « ${e.mot} », écris l’élément ancien qui veut dire « ${e.sens} ».`,
      hint: 'Cherche un morceau que d’autres mots savants partagent.',
      etapes: [
        `Compare « ${e.mot} » et « ${e.autre} » : un élément ${e.langue === 'grec' ? 'grec' : 'latin'} leur est commun.`,
        'Garde ce morceau commun : c’est lui qui porte le sens demandé.',
      ],
    },
  );
}

function relierEmprunts(rng: Rng): QuestionDraft {
  const langues = pickN(rng, [...new Set(EMPRUNTS.map((x) => x.langue))], 5);
  const mots = langues.map((l) => rng.pick(EMPRUNTS.filter((x) => x.langue === l)));
  return relier(
    rng,
    mots.map((e) => ({ gauche: e.mot, droite: e.langue, cle: e.mot })),
    {
      prompt: 'Relie chaque mot à la langue à laquelle le français l’a emprunté.',
      figure: aRelier(mots.map((e) => e.mot)),
      hint: 'Commence par les mots dont le pays est évident.',
      etapes: ['Relie d’abord les mots que tu reconnais.', 'Déduis les autres en comparant les langues restantes.'],
    },
  );
}

function expertEtymologie(rng: Rng): QuestionDraft {
  const [a, b] = pickN(rng, SAVANTS, 2);
  if (!a || !b) throw new RangeError('banque trop petite');
  const e = rng.pick(EMPRUNTS);
  const choix = (s: typeof a) => rng.shuffle([s.sens, ...s.faux.slice(0, 2)]);
  const langues = [
    e.langue,
    ...pickN(
      rng,
      [...new Set(EMPRUNTS.map((x) => x.langue))].filter((l) => l !== e.langue),
      2,
    ),
  ];
  return completer(
    [
      aChoisir(`« ${a.mot} » (${a.parties.join(' + ')}) :`, choix(a), a.sens),
      aChoisir(`« ${b.mot} » (${b.parties.join(' + ')}) :`, choix(b), b.sens),
      aChoisir(`Langue d’emprunt de « ${e.mot} » :`, rng.shuffle(langues), e.langue),
    ],
    {
      prompt: 'Lis le texte, puis explique deux mots savants et un mot emprunté.',
      figure: texte([`Au club, on parle de « ${a.mot} » et de « ${b.mot} ». ${e.phrase}`]),
      hint: 'Les morceaux entre parenthèses viennent du grec ou du latin.',
      etapes: ['Donne le sens de chaque morceau.', 'Assemble les sens, puis cherche l’origine du dernier mot.'],
    },
  );
}

function etymologieDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return sensElement(rng);
    case 2:
      return langueDEmprunt(rng);
    case 3:
      return ecrireElement(rng);
    case 4:
      return relierEmprunts(rng);
    default:
      return expertEtymologie(rng);
  }
}

// ───────────────────────── 6. Néologismes ─────────────────────────

const DE_FORME = 'un néologisme de forme';
const DE_SENS = 'un néologisme de sens';
const ANCIEN = 'un sens ancien du mot';
/** Explication d'une erreur, selon la bonne réponse puis la proposition choisie. */
const WHY_TYPE: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  [DE_FORME]: {
    [DE_SENS]: 'Un néologisme de sens garde un mot déjà là : ici, c’est le mot lui-même qui a été fabriqué récemment.',
    [ANCIEN]: 'Ce mot a été fabriqué récemment, au XXe siècle : ce n’est pas un sens ancien.',
  },
  [DE_SENS]: {
    [DE_FORME]:
      'Un néologisme de forme est un mot qu’on fabrique : ici, le mot existait déjà, seul son sens est nouveau.',
    [ANCIEN]: 'Ce sens vient de l’informatique : il est récent.',
  },
  [ANCIEN]: {
    [DE_FORME]: 'Un néologisme de forme est un mot qu’on fabrique : ici, le mot existait déjà.',
    [DE_SENS]: 'Ici, la phrase emploie le sens ancien du mot, en dehors de l’informatique : ce sens n’est pas nouveau.',
  },
};

/** Les deux sens d'un mot, puis celui de la phrase : à l'élève de dire s'il est récent. */
const deuxSens = (s: SensNouveau, ici: string) =>
  `En dehors de l’informatique, « ${s.mot} » veut dire « ${s.ancien} ». Dans la phrase, il veut dire « ${ici} ».`;

function reconnaitreType(rng: Rng): QuestionDraft {
  const sorte = rng.pick([DE_FORME, DE_SENS, ANCIEN] as const);
  const s = rng.pick(SENS_NOUVEAUX);
  const f = rng.pick(FORMES_NOUVELLES);
  const [mot, phrase, detail] =
    sorte === DE_FORME
      ? [f.mot, f.phrase, `« ${f.mot} » est un mot du XXe siècle, ${f.origine}.`]
      : sorte === DE_SENS
        ? [s.mot, s.phraseNouvelle, deuxSens(s, s.nouveau)]
        : [s.mot, s.phraseAncienne, deuxSens(s, s.ancien)];
  return qcm(
    rng,
    sorte,
    [DE_FORME, DE_SENS, ANCIEN].filter((x) => x !== sorte).map((x) => [x, WHY_TYPE[sorte]?.[x] ?? ''] as const),
    {
      prompt: `Choisis ce qu’illustre « ${mot} » dans la phrase.`,
      figure: texte([phrase, detail], 'Le document'),
      hint: 'Demande-toi si le mot est neuf ou seulement son sens.',
      etapes: ['Lis la phrase et la note sur le mot.', 'Choisis : mot neuf, sens neuf ou sens ancien.'],
    },
  );
}

const PROCEDES = {
  derivation: 'dérivation à partir d’un seul mot',
  melange: 'mélange de deux mots',
  emprunt: 'emprunt à une langue étrangère',
  sens: 'sens nouveau d’un mot existant',
} as const;
const WHY_PROCEDE: Readonly<Record<keyof typeof PROCEDES, string>> = {
  derivation: 'Dériver, c’est former un mot à partir d’un seul autre mot.',
  melange: 'Un mélange réunit des morceaux de deux mots.',
  emprunt: 'La note cite des mots français de départ : rien n’est pris à l’étranger.',
  sens: 'Un sens nouveau ne change pas la forme du mot.',
};

function procede(rng: Rng): QuestionDraft {
  const cle = rng.pick(['derivation', 'melange', 'sens'] as const);
  const s = rng.pick(SENS_NOUVEAUX);
  const f = cle === 'sens' ? undefined : rng.pick(FORMES_NOUVELLES.filter((x) => x.procede === cle));
  const [mot, note] = f
    ? [f.mot, `« ${f.mot} » : ${f.origine}.`]
    : [s.mot, `« ${s.mot} » désignait déjà autre chose : « ${s.ancien} ».`];
  return qcm(
    rng,
    PROCEDES[cle],
    (Object.keys(PROCEDES) as (keyof typeof PROCEDES)[])
      .filter((k) => k !== cle)
      .map((k) => {
        const why =
          cle === 'sens' && k === 'emprunt'
            ? 'Ici, le mot existait déjà en français : seul son sens est nouveau.'
            : WHY_PROCEDE[k];
        return [PROCEDES[k], why] as const;
      }),
    {
      prompt: `Choisis le procédé qui a créé le néologisme « ${mot} ».`,
      figure: texte([f ? f.phrase : s.phraseNouvelle, note], 'Le document'),
      hint: 'Observe si la forme est neuve et de combien de mots elle vient.',
      etapes: ['Compte les mots de départ cités dans la note.', 'Regarde s’ils sont entiers, raccourcis ou inchangés.'],
    },
  );
}

function motDeDepart(rng: Rng): QuestionDraft {
  const f = rng.pick(FORMES_NOUVELLES.filter((x) => x.procede !== 'melange'));
  return saisie(
    sansExigerAccents(f.base, ...(AUTRES_BASES[f.mot] ?? [])),
    [[f.mot, 'Tu as recopié le néologisme : cherche le mot qui existait avant.']],
    {
      prompt: `Écris le mot déjà connu qui a servi à créer « ${f.mot} ».`,
      figure: texte([f.phrase], 'La phrase'),
      hint: 'Retire le morceau ajouté et cherche un mot entier.',
      etapes: [`Cherche dans « ${f.mot} » un mot ou un début de mot connu.`, 'Écris ce mot en entier.'],
    },
  );
}

function relierSensNouveaux(rng: Rng): QuestionDraft {
  const cinq = pickN(rng, SENS_NOUVEAUX, 5);
  return relier(
    rng,
    cinq.map((s) => ({ gauche: s.mot, droite: s.nouveau, cle: s.mot, resume: s.court })),
    {
      prompt: 'Relie chaque mot au sens nouveau que lui donne l’informatique.',
      figure: aRelier(cinq.map((s) => s.mot)),
      hint: 'Pense d’abord au sens ancien, puis à l’écran.',
      etapes: ['Pense au sens ancien de chaque mot.', 'Cherche ce qui lui ressemble dans un ordinateur.'],
    },
  );
}

function expertNeologisme(rng: Rng): QuestionDraft {
  const s = rng.pick(SENS_NOUVEAUX);
  const f = rng.pick(FORMES_NOUVELLES.filter((x) => x.procede !== 'melange'));
  const t = rng.pick(SENS_NOUVEAUX.filter((x) => x !== s));
  const types = [DE_FORME, DE_SENS, ANCIEN];
  return completer(
    [
      aChoisir(`Phrase A, « ${s.mot} » :`, types, DE_SENS),
      aChoisir(`Phrase B, « ${t.mot} » :`, types, ANCIEN),
      aChoisir(`Phrase C, « ${f.mot} » :`, types, DE_FORME),
      aEcrire(`Mot déjà connu caché dans « ${f.mot} » :`, ...sansExigerAccents(f.base, ...(AUTRES_BASES[f.mot] ?? []))),
    ],
    {
      prompt: 'Lis le texte, classe les trois mots, puis écris le mot de départ.',
      figure: texte([
        `(A) ${s.phraseNouvelle}`,
        `(B) ${t.phraseAncienne}`,
        `(C) ${f.phrase}`,
        `Note : « ${s.mot} » et « ${t.mot} » ont aussi un sens hors de l’informatique ; « ${f.mot} » est un mot du XXe siècle.`,
      ]),
      hint: 'Un même mot peut avoir un sens ancien et un sens récent.',
      etapes: [
        'Demande-toi, pour chaque phrase, de quel objet on parle.',
        'Cherche ensuite si le mot est neuf ou ancien.',
      ],
    },
  );
}

function neologismeDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return reconnaitreType(rng);
    case 2:
      return procede(rng);
    case 3:
      return motDeDepart(rng);
    case 4:
      return relierSensNouveaux(rng);
    default:
      return expertNeologisme(rng);
  }
}

// ───────────────────────── Chapitre ─────────────────────────

export const F5_VOCABULAIRE: readonly Skill[] = [
  notion({
    id: 'f5-sens-dictionnaire',
    title: 'Sens d’un mot et dictionnaire',
    memo: [
      'Pour trouver un sens, lis d’abord le **contexte**, puis vérifie dans le **dictionnaire**.',
      'Un verbe s’y cherche à l’**infinitif** : « nous partons » se cherche sous « partir ».',
      'Un **mot polysémique** a plusieurs sens : choisis celui qui va avec la phrase.',
    ],
    faits: faits(
      'sens',
      'v5-prog-dictionnaire',
      'v5-dictionnaire',
      'v5-infinitif',
      'v5-polysemie',
      ...idsDe(ARTICLES.flatMap((a) => a.sens)),
    ),
    sens: [SENS_VOCABULAIRE_5E.dictionnaire],
    generate: dictionnaireDraft,
  }),
  notion({
    id: 'f5-relations-sens',
    title: 'Les relations de sens',
    memo: [
      'Des **synonymes** ont un sens voisin, des **antonymes** des sens opposés.',
      'Un **champ lexical** réunit des mots d’un même thème, comme « vague » et « port ».',
      'Un **mot polysémique** garde la même forme avec plusieurs sens.',
    ],
    faits: faits(
      'relations-sens',
      'v5-def-synonyme',
      'v5-def-antonyme',
      'v5-def-champ',
      'v5-polysemie',
      ...idsDe(SYNONYMIES, ANTONYMIES, POLYSEMIES),
    ),
    sens: [SENS_VOCABULAIRE_5E.sens],
    generate: sensDraft,
  }),
  notion({
    id: 'f5-relations-forme',
    title: 'Les relations de forme',
    memo: [
      'Des mots d’une même **famille de mots** partagent un **radical**, comme « long » et « longueur ».',
      'Un **mot dérivé** ajoute un préfixe ou un suffixe ; un **mot composé** réunit des mots.',
      'Des **paronymes** se ressemblent, mais leur origine et leur sens diffèrent.',
    ],
    faits: faits(
      'relations-forme',
      'v5-def-radical',
      'v5-def-prefixe',
      'v5-def-suffixe',
      'v5-def-compose',
      'v5-def-paronyme',
      'v5-paires-paronymes',
      'v5-paires-paronymes-2',
      ...idsDe(MOTS_COMPOSES, DERIVES),
    ),
    sens: [SENS_VOCABULAIRE_5E.forme],
    generate: formeDraft,
  }),
  notion({
    id: 'f5-prefixes-suffixes',
    title: 'Préfixes et suffixes fréquents',
    memo: [
      'Un **préfixe** se place avant le radical, un **suffixe** après.',
      'Chacun ajoute un sens : « re- » dit souvent « à nouveau », « -able » dit « qu’on peut ».',
      'Découpe un mot inconnu pour deviner son sens.',
    ],
    faits: faits('affixes', 'v5-def-prefixe', 'v5-def-suffixe', FAIT_LAVEMENT, ...idsDe(AFFIXES)),
    sens: [SENS_VOCABULAIRE_5E.affixes],
    generate: affixesDraft,
  }),
  notion({
    id: 'f5-etymologie-emprunts',
    title: 'Étymologie et emprunts',
    memo: [
      'L’**étymologie** raconte l’origine d’un mot.',
      'Des éléments grecs ou latins forment des mots savants : « bio » veut dire « vie ».',
      'Un **emprunt** est un mot pris à une autre langue, comme « judo », venu du japonais.',
    ],
    faits: faits('etymologie', ...idsDe(ELEMENTS, SAVANTS, EMPRUNTS), ...ELEMENTS.map((e) => e.faitAutreId)),
    sens: [SENS_VOCABULAIRE_5E.etymologie],
    generate: etymologieDraft,
  }),
  notion({
    id: 'f5-neologismes',
    title: 'Les néologismes',
    memo: [
      'Un **néologisme** est un mot ou un sens nouveau dans la langue.',
      'Le **néologisme de forme** crée un mot : « cadreur » vient de « cadrer ».',
      'Le **néologisme de sens** ajoute un sens à un mot connu, comme « menu » sur un écran.',
    ],
    faits: faits(
      'neologisme',
      'v5-def-neologisme',
      'v5-neo-forme',
      'v5-neo-sens',
      ...idsDe(SENS_NOUVEAUX, FORMES_NOUVELLES),
      ...SENS_NOUVEAUX.map((s) => s.faitAncienId),
    ),
    sens: [SENS_VOCABULAIRE_5E.neologisme],
    generate: neologismeDraft,
  }),
];
