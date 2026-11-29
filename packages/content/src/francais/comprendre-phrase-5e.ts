import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import {
  ACTES,
  COMPLEXES,
  COMPLEXES_PIEGES,
  COORDONNEES,
  EMPLOIS,
  EXEMPLES,
  EXCLAMATIONS,
  FORMEES,
  FORMES,
  JUXTAPOSEES,
  MULTIPLES,
  NEGATIONS,
  NEGATIONS_PIEGES,
  NON_VERBALES,
  PHRASES_PIEGES,
  PHRASES_TYPEES,
  RELATIONS,
  SENS_COMPRENDRE_5E,
  SIGNES,
  SIMPLES,
  SIMPLES_PIEGES,
  SORTES,
  TOUS_SIGNES,
  TYPES_PHRASE,
  USAGES,
  faitsComprendre5e,
  libelleActe,
  motDe,
  relationDe,
  sorteDe,
  texteCoord,
  texteJuxta,
  type Analyse,
  type Emploi,
  type Forme,
  type Juxta,
  type Lien,
  type Phrase,
  type Relation,
  type Signe,
  type Sorte,
  type TypePhrase,
  type Usage,
} from './comprendre-phrase-5e.donnees.ts';
import {
  aChoisir,
  aEcrire,
  bullesLignes,
  completer,
  ecritures,
  notion,
  qcm,
  relier,
  saisie,
  texte,
} from './grammaire-5e-outils.ts';
import { at, avecOuSansAccents, pickN } from './outils.ts';

/**
 * Chapitre « Comprendre la phrase » (5e). Programme de français du cycle 4 (BO n° 10 de 2026), cinquième :
 * « Comprendre ce qu’est une phrase pour mieux lire et mieux écrire ».
 */

/** « de la virgule », « du point », « des deux-points ». */
const duNom = (nom: string): string => nom.replace(/^les /, 'des ').replace(/^le /, 'du ').replace(/^la /, 'de la ');
const court = (nom: string): string => nom.replace(/^(?:les|le|la) /, '');

// ───────────────────────── 1. Les signes de ponctuation ─────────────────────────

/** Rôles trop proches pour être proposés l'un contre l'autre. */
const PROCHES: readonly (readonly [Emploi, Emploi])[] = [
  ['citation', 'paroles'],
  ['liste', 'enumeration'],
  ['precision', 'insertion'],
  ['explication', 'liees'],
];
const proches = (a: Emploi, b: Emploi) => PROCHES.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const ROLES_SIGNES_PROCHES: readonly Signe[] = ['deux-points', 'guillemets'];

/** `n` emplois différents, jamais proches deux à deux. */
function emploisDistincts(rng: Rng, n: number, premier: readonly Emploi[] = []): Emploi[] {
  const pris = [...premier];
  for (const e of rng.shuffle(Object.keys(EMPLOIS) as Emploi[])) {
    if (pris.length >= n) break;
    if (!pris.includes(e) && !pris.some((p) => proches(p, e))) pris.push(e);
  }
  return pris;
}

const usageDe = (rng: Rng, e: Emploi): Usage => rng.pick(USAGES.filter((x) => x.emploi === e));

/** Ce qu’il faudrait trouver dans la phrase pour que le signe joue ce rôle. */
const CONDITIONS: Readonly<Record<Emploi, string>> = {
  liste: 'Il faudrait plusieurs éléments cités à la suite.',
  tete: 'Il faudrait un complément placé tout au début de la phrase.',
  insertion: 'Il faudrait un groupe placé au milieu, entre deux signes.',
  explication: 'Il faudrait que la suite explique ce qui précède.',
  enumeration: 'Il faudrait une liste placée après le signe.',
  citation: 'Il faudrait des paroles placées après le signe.',
  paroles: 'Il faudrait des mots cités entre les deux signes.',
  precision: 'Il faudrait une précision placée entre les deux signes.',
  inachevee: 'Il faudrait une phrase qui s’interrompt.',
  liees: 'Il faudrait deux propositions complètes de part et d’autre.',
};
/** « La virgule sert à… », « Les guillemets servent à… ». */
const sertA = (s: Signe): string => {
  const { nom, role } = SIGNES[s];
  return `${nom.charAt(0).toUpperCase()}${nom.slice(1)} ${nom.startsWith('les ') ? 'servent' : 'sert'} à ${role}.`;
};

/** Ce qu’on cherche dans la phrase pour trouver le signe qui joue un rôle. */
const CHERCHE: Readonly<Record<Emploi, string>> = {
  liste: 'des éléments cités à la suite',
  tete: 'un complément placé au début',
  insertion: 'un groupe ajouté au milieu',
  explication: 'une partie qui explique l’autre',
  enumeration: 'une liste annoncée',
  citation: 'des paroles annoncées',
  paroles: 'des mots cités',
  precision: 'un ajout qui précise',
  inachevee: 'une phrase qui s’interrompt',
  liees: 'deux propositions complètes',
};

/** Entre guillemets, sauf si le texte en contient déjà (jamais de guillemets imbriqués). */
const citer = (t: string, sinon = t): string => (t.includes('«') ? sinon : `« ${t} »`);

function ponctuationDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const s = rng.pick(TOUS_SIGNES);
      const autres = TOUS_SIGNES.filter(
        (x) => x !== s && !(ROLES_SIGNES_PROCHES.includes(s) && ROLES_SIGNES_PROCHES.includes(x)),
      );
      const info = SIGNES[s];
      return qcm(
        rng,
        info.role,
        pickN(rng, autres, 2).map((x) => [SIGNES[x].role, `Ce rôle est celui ${duNom(SIGNES[x].nom)}.`] as const),
        {
          prompt: `Quel est le rôle ${duNom(info.nom)} ${citer(info.symbole, `(${info.symbole})`)} ?`,
          hint: 'Imagine une phrase écrite avec ce signe.',
          etapes: [`Lis cet exemple : ${citer(EXEMPLES[s].texte)}`, `Observe : ${EXEMPLES[s].preuve}.`],
        },
      );
    }
    case 2: {
      const x = rng.pick(USAGES);
      const nom = x.emploi === 'insertion' ? 'des deux virgules' : duNom(SIGNES[x.signe].nom);
      const faux = pickN(
        rng,
        (Object.keys(EMPLOIS) as Emploi[]).filter((e) => e !== x.emploi && !proches(e, x.emploi)),
        3,
      );
      return qcm(
        rng,
        EMPLOIS[x.emploi],
        faux.map((e) => [EMPLOIS[e], CONDITIONS[e]] as const),
        {
          prompt: `Quel est le rôle ${nom} dans cette phrase ?`,
          figure: texte([x.texte]),
          hint: 'Lis la phrase à voix haute et arrête-toi sur le signe.',
          etapes: [`Regarde ce qui entoure ${SIGNES[x.signe].nom} dans la phrase.`, `Observe : ${x.preuve}.`],
        },
      );
    }
    case 3: {
      const m = rng.pick(MULTIPLES);
      const q = rng.pick(m.questions);
      const autres: readonly Signe[] = [
        ...m.questions.filter((x) => x.signe !== q.signe).map((x) => x.signe),
        'point',
        'virgule',
      ];
      return saisie(
        [...new Set(SIGNES[q.signe].ecrit.flatMap(avecOuSansAccents))],
        autres.map((s) => [court(SIGNES[s].nom), sertA(s)] as const),
        {
          prompt: `Lis la phrase. Écris le nom du signe qui sert ici à ${EMPLOIS[q.emploi]}.`,
          figure: texte([m.texte]),
          hint: 'Passe les signes de la phrase en revue, un par un.',
          etapes: [`Cherche dans la phrase ${CHERCHE[q.emploi]}.`, `Observe : ${q.preuve}.`],
        },
      );
    }
    case 4: {
      const usages = emploisDistincts(rng, 5).map((e) => usageDe(rng, e));
      const RESUMES: Readonly<Record<Emploi, string>> = {
        liste: 'énumérer',
        tete: 'détacher',
        insertion: 'encadrer',
        explication: 'expliquer',
        enumeration: 'annoncer la liste',
        citation: 'annoncer la parole',
        paroles: 'citer',
        precision: 'préciser',
        inachevee: 'suspendre',
        liees: 'relier',
      };
      return relier(
        rng,
        usages.map((x, i) => ({
          gauche: `Ligne ${i + 1}, ${court(SIGNES[x.signe].nom)}`,
          droite: EMPLOIS[x.emploi],
          cle: `ligne ${i + 1}`,
          resume: RESUMES[x.emploi],
        })),
        {
          prompt: 'Lis le texte. Associe chaque ligne au rôle du signe nommé.',
          figure: texte(usages.map((x) => x.texte)),
          hint: 'Commence par les phrases dont tu es sûr, puis élimine.',
          etapes: bullesLignes(
            usages.map((x) => x.preuve),
            2,
          ),
        },
      );
    }
    default: {
      const emplois = emploisDistincts(rng, 4, ['tete']);
      const lignes = rng.shuffle(emplois).map((e) => usageDe(rng, e));
      const n = lignes.findIndex((x) => x.emploi === 'tete');
      const groupe = at(lignes, n).groupe ?? '';
      const options = emploisDistincts(rng, 6, emplois).map((e) => EMPLOIS[e]);
      return completer(
        lignes.map((x, i) =>
          i === n
            ? aEcrire(`Complément détaché de la ligne ${i + 1} :`, groupe, `${groupe},`)
            : aChoisir(`Ligne ${i + 1}, ${court(SIGNES[x.signe].nom)} :`, options, EMPLOIS[x.emploi]),
        ),
        {
          prompt: `Lis le texte. Choisis le rôle des signes nommés, puis écris le complément détaché de la ligne ${n + 1}.`,
          figure: texte(lignes.map((x) => x.texte)),
          hint: 'Un complément détaché au début précise le lieu, le temps ou la cause.',
          etapes: bullesLignes(
            lignes.map((x) => x.preuve),
            2,
          ),
        },
      );
    }
  }
}

// ───────────────────────── 2. Les types de phrases ─────────────────────────

/** Bulle qui dit quoi faire avant de donner l’explication. */
const observer = (preuve: string) => `Observe : ${preuve}.`;
const DEF_TYPES = 'Demande-toi si la phrase affirme, pose une question ou donne un ordre.';
/** Masculin (avec « type ») et féminin (avec « phrase »). */
const ECRITURES_TYPE: Readonly<Record<TypePhrase, readonly (readonly [string, string])[]>> = {
  déclaratif: [['déclaratif', 'déclarative']],
  interrogatif: [['interrogatif', 'interrogative']],
  impératif: [
    ['impératif', 'impérative'],
    ['injonctif', 'injonctive'],
  ],
};
const typeAccepte = (t: TypePhrase): string[] => [
  ...new Set(
    ECRITURES_TYPE[t]
      .flatMap(([m, f]) => [m, `type ${m}`, `le type ${m}`, f, `phrase ${f}`, `une phrase ${f}`])
      .flatMap(avecOuSansAccents),
  ),
];
const WHY_TYPE: Readonly<Record<TypePhrase, string>> = {
  déclaratif: 'Une phrase de ce type affirme : elle présente quelque chose comme vrai.',
  interrogatif: 'Une phrase de ce type pose une question directe.',
  impératif: 'Une phrase de ce type donne un ordre ou invite à agir.',
};
const TOUTES_PHRASES: readonly Phrase[] = [...PHRASES_TYPEES, ...PHRASES_PIEGES];
const PIEGE_EXCLAMATIF = 'L’exclamation est une forme, pas un type.';
const EFFETS = ['informer', 'questionner', 'faire agir'] as const;
const TOUS_ACTES = Object.values(ACTES).flat();
const INDIRECTS = [...ACTES.demandeParQuestion, ...ACTES.ordreParAffirmation];

function typesDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick(PHRASES_TYPEES);
      return qcm(
        rng,
        `type ${p.type}`,
        TYPES_PHRASE.filter((t) => t !== p.type).map((t) => [`type ${t}`, WHY_TYPE[t]] as const),
        {
          prompt: `Choisis le type de cette phrase : « ${p.texte} »`,
          hint: 'Imagine ce que veut faire la personne qui parle.',
          etapes: [DEF_TYPES, observer(p.preuve)],
        },
      );
    }
    case 2: {
      const t = rng.pick(TYPES_PHRASE);
      const bon = rng.pick(TOUTES_PHRASES.filter((p) => p.type === t));
      const faux = pickN(
        rng,
        TOUTES_PHRASES.filter((p) => p.type !== t),
        3,
      );
      return qcm(
        rng,
        bon.texte,
        faux.map((p) => [p.texte, observer(p.preuve)] as const),
        {
          prompt: `Quelle phrase est de type ${t} ?`,
          hint: 'Ne te fie pas au seul signe final : regarde ce que fait la phrase.',
          etapes: [DEF_TYPES, observer(bon.preuve)],
        },
      );
    }
    case 3: {
      const p = rng.pick(PHRASES_PIEGES);
      return saisie(
        typeAccepte(p.type),
        [
          ...TYPES_PHRASE.filter((t) => t !== p.type).map((t) => [t, observer(p.preuve)] as const),
          ['exclamatif', PIEGE_EXCLAMATIF] as const,
          ['exclamative', PIEGE_EXCLAMATIF] as const,
        ],
        {
          prompt: 'Écris le type de cette phrase.',
          figure: texte([p.texte]),
          hint: 'Il existe trois types. Le point d’exclamation n’en crée pas un quatrième.',
          etapes: [DEF_TYPES, observer(p.preuve)],
        },
      );
    }
    case 4: {
      const actes = rng.shuffle(Object.values(ACTES).map((g) => rng.pick(g)));
      return relier(
        rng,
        actes.map((a, i) => ({
          gauche: `Ligne ${i + 1}`,
          droite: libelleActe(a),
          cle: `${i + 1}`,
          resume: `${a.type}, ${a.effet}`,
        })),
        {
          prompt: 'Lis le texte. Associe chaque ligne à son type et à l’effet recherché.',
          figure: texte(actes.map((a) => a.texte)),
          hint: 'Une question peut demander une action au lieu d’une réponse.',
          etapes: bullesLignes(
            actes.map((a) => a.preuve),
            2,
          ),
        },
      );
    }
    default: {
      // Effets tirés librement, avec au moins une phrase dont l’effet ne suit pas le type.
      const indirect = rng.pick(INDIRECTS);
      const lignes = rng.shuffle([
        indirect,
        ...pickN(
          rng,
          TOUS_ACTES.filter((a) => a !== indirect),
          4,
        ),
      ]);
      return completer(
        lignes.flatMap((a, i) => [
          aChoisir(`Ligne ${i + 1}, type :`, TYPES_PHRASE, a.type),
          aChoisir(`Ligne ${i + 1}, effet :`, EFFETS, a.effet),
        ]),
        {
          prompt: 'Lis le texte. Pour chaque ligne, choisis le type de la phrase et l’effet recherché.',
          figure: texte(lignes.map((a) => a.texte)),
          hint: 'Le type se voit dans la construction ; l’effet dépend de ce qu’on attend du lecteur.',
          etapes: bullesLignes(
            lignes.map((a) => a.preuve),
            2,
          ),
        },
      );
    }
  }
}

// ───────────────────────── 3. Les formes de phrases ─────────────────────────

const DEF_FORMES = 'Cherche les mots de négation, puis regarde le signe final.';
const PREUVE_TYPE: Readonly<Record<string, string>> = {
  déclaratif: 'elle affirme',
  interrogatif: 'elle pose une question',
  impératif: 'elle donne un ordre',
};

const CONDITIONS_FORME: Readonly<Record<Forme, string>> = {
  négative: 'Cette réponse demande une négation, sans point d’exclamation.',
  exclamative: 'Cette réponse demande un point d’exclamation, sans négation.',
  'négative et exclamative': 'Cette réponse demande à la fois une négation et un point d’exclamation.',
  'aucune des deux': 'Cette réponse convient seulement sans négation ni point d’exclamation.',
};

function formesDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
    case 2: {
      const formes = level === 1 ? FORMES.filter((f) => f !== 'négative et exclamative') : FORMES;
      const forme = rng.pick(formes);
      const p = rng.pick(FORMEES.filter((x) => x.forme === forme));
      return qcm(
        rng,
        forme,
        formes.filter((f) => f !== forme).map((f) => [f, CONDITIONS_FORME[f]] as const),
        {
          prompt:
            level === 1
              ? `Choisis la forme de cette phrase : « ${p.texte} »`
              : `Une phrase peut cumuler deux formes. Choisis la forme de cette phrase : « ${p.texte} »`,
          hint: 'Regarde les mots autour du verbe, puis le signe final.',
          etapes: [DEF_FORMES, observer(p.preuve)],
        },
      );
    }
    case 3:
    case 4: {
      const n = rng.pick(level === 3 ? NEGATIONS : NEGATIONS_PIEGES);
      return saisie(ecritures(n.negative, ...n.variantes), n.pieges, {
        prompt: `Transforme à la forme négative avec « ${n.mots} » : « ${n.positive} »`,
        hint: n.indice,
        etapes: n.etapes,
      });
    }
    default: {
      const e = rng.pick(EXCLAMATIONS);
      const autres = pickN(
        rng,
        FORMEES.filter((x) => x.texte !== e.texte),
        3,
      );
      const exclamative = {
        texte: e.texte,
        forme: 'exclamative' as Forme,
        type: 'déclaratif',
        preuve: `« ${e.mot} » ouvre une exclamation, sans négation`,
      };
      const lignes = rng.shuffle([exclamative, ...autres]);
      const n = lignes.findIndex((x) => x.texte === e.texte);
      const k = rng.pick(lignes.map((_, i) => i).filter((i) => i !== n));
      return completer(
        [
          ...lignes.map((x, i) => aChoisir(`Ligne ${i + 1}, forme :`, FORMES, x.forme)),
          aChoisir(`Type de la ligne ${k + 1} :`, TYPES_PHRASE, at(lignes, k).type),
          aEcrire(`Mot exclamatif de la ligne ${n + 1} :`, e.mot),
        ],
        {
          prompt: `Lis le texte. Indique la forme de chaque phrase, le type de la ligne ${k + 1} et le mot exclamatif de la ligne ${n + 1}.`,
          figure: texte(lignes.map((x) => x.texte)),
          hint: 'La forme s’ajoute au type. Un mot exclamatif se place en tête de phrase.',
          etapes: [
            ...bullesLignes(
              lignes.map((x) => x.preuve),
              2,
            ),
            `Relis la ligne ${k + 1} : ${PREUVE_TYPE[at(lignes, k).type]}. Relève le premier mot de la ligne ${n + 1}.`,
          ],
        },
      );
    }
  }
}

// ───────────────────────── 4. Simple, complexe, non verbale ─────────────────────────

const DEF_SORTES = 'Cherche les verbes conjugués, un par un.';
const BANQUE: Readonly<Record<Sorte, readonly Analyse[]>> = {
  'phrase simple': SIMPLES,
  'phrase complexe': COMPLEXES,
  'phrase non verbale': NON_VERBALES,
};
const AVEC_PIEGES: readonly Analyse[] = [
  ...SIMPLES,
  ...SIMPLES_PIEGES,
  ...COMPLEXES,
  ...COMPLEXES_PIEGES,
  ...NON_VERBALES,
];
const enumerer = (verbes: readonly string[]) => verbes.map((v) => `« ${v} »`).join(', ');
const preuveSorte = (a: Analyse): string =>
  a.verbes.length === 0
    ? 'Observe : aucun verbe conjugué, la phrase est non verbale.'
    : a.verbes.length === 1
      ? `Compte un seul verbe conjugué, ${enumerer(a.verbes)}.`
      : `Compte les verbes conjugués ${enumerer(a.verbes)}.`;
const NOMBRES = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit'] as const;
const nombre = (n: number): [string, string] => [String(n), at(NOMBRES, n)];
const compose = (v: string) => /^(?:a|ont|sont) /.test(v);
const bulleVerbe = (a: Analyse, i: number): string => {
  const v = at(a.verbes, i);
  const suite = compose(v) ? ' : un temps composé forme un seul verbe' : '';
  return `Cherche ce que fait « ${at(a.sujets, i)} » : « ${v} »${suite}.`;
};
const resumeSorte = (a: Analyse): string => {
  if (a.verbes.length === 0) return 'aucun verbe conjugué';
  return `${a.verbes.length === 1 ? 'un verbe' : 'deux verbes'}, ${enumerer(a.verbes)}`;
};
const verbeAccepte = (v: string): string[] => [...new Set([v, v.replace(/^(?:se |s’)/, '')])];

function sortesDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const sorte = rng.pick(SORTES);
      const a = rng.pick(BANQUE[sorte]);
      return qcm(
        rng,
        sorte,
        SORTES.filter((s) => s !== sorte).map((s) => [s, preuveSorte(a)] as const),
        {
          prompt: `Choisis la nature de cette phrase : « ${a.texte} »`,
          hint: 'Compte les verbes conjugués avant de choisir.',
          etapes: [DEF_SORTES, preuveSorte(a)],
        },
      );
    }
    case 2: {
      const sorte = rng.pick(SORTES);
      const bon = rng.pick(AVEC_PIEGES.filter((a) => sorteDe(a) === sorte));
      const faux = pickN(
        rng,
        AVEC_PIEGES.filter((a) => sorteDe(a) !== sorte),
        3,
      );
      return qcm(
        rng,
        bon.texte,
        faux.map((a) => [a.texte, preuveSorte(a)] as const),
        {
          prompt: `Quelle phrase est une ${sorte} ?`,
          hint: 'Un infinitif ou une longue phrase peuvent tromper.',
          etapes: [DEF_SORTES, preuveSorte(bon)],
        },
      );
    }
    case 3: {
      const sorte = rng.pick(SORTES);
      const a = rng.pick(AVEC_PIEGES.filter((x) => sorteDe(x) === sorte));
      return completer(
        [
          aEcrire('Nombre de verbes conjugués (en chiffres) :', ...nombre(a.verbes.length)),
          aChoisir('C’est une', SORTES, sorteDe(a)),
        ],
        {
          prompt: `Complète l’analyse de la phrase « ${a.texte} »`,
          hint: 'Un verbe à l’infinitif n’est pas conjugué.',
          etapes: [DEF_SORTES, preuveSorte(a)],
        },
      );
    }
    case 4: {
      const a = rng.pick([...COMPLEXES, ...COMPLEXES_PIEGES]);
      return completer(
        a.verbes.map((v, i) => aEcrire(`Verbe conjugué n° ${i + 1} :`, ...verbeAccepte(v))),
        {
          prompt: `Cette phrase complexe a deux verbes conjugués. Écris-les dans l’ordre : « ${a.texte} »`,
          hint: 'Un temps composé forme un seul verbe, avec son auxiliaire.',
          etapes: [bulleVerbe(a, 0), bulleVerbe(a, 1)],
        },
      );
    }
    default: {
      const lignes = rng.shuffle([
        rng.pick(NON_VERBALES),
        rng.pick(SIMPLES_PIEGES),
        rng.pick(COMPLEXES_PIEGES),
        rng.pick([...SIMPLES, ...COMPLEXES]),
      ]);
      const total = lignes.reduce((s, a) => s + a.verbes.length, 0);
      return completer(
        [
          ...lignes.map((a, i) => aChoisir(`Ligne ${i + 1} :`, SORTES, sorteDe(a))),
          aEcrire('Total des verbes conjugués (en chiffres) :', ...nombre(total)),
        ],
        {
          prompt: 'Lis le texte. Indique la nature de chaque phrase, puis le total des verbes conjugués.',
          figure: texte(lignes.map((a) => a.texte)),
          hint: 'Traite les lignes une par une avant d’additionner.',
          etapes: [
            ...bullesLignes(lignes.map(resumeSorte), 2),
            `Additionne les verbes : ${lignes.map((a) => a.verbes.length).join(' + ')}.`,
          ],
        },
      );
    }
  }
}

// ───────────────────────── 5. Juxtaposition et coordination ─────────────────────────

const WHY_MOT: Readonly<Record<Relation, string>> = {
  'une cause': '« car » introduit une explication.',
  'une opposition': '« mais » oppose deux idées.',
  'une addition': '« et » ajoute une idée à une autre.',
  'un choix': '« ou » présente un choix entre deux possibilités.',
};
type Mode = 'juxtaposition' | 'coordination';
const MODES: readonly Mode[] = ['juxtaposition', 'coordination'];
const autreMode = (m: Mode): Mode => (m === 'juxtaposition' ? 'coordination' : 'juxtaposition');
const libelleLien = (m: Mode, r: Relation) => `${m} : ${r}`;
interface Ligne extends Lien {
  readonly texte: string;
  readonly mode: Mode;
  /** Ce qu’on voit entre les deux propositions. */
  readonly repere: string;
}
const SIGNES_LIEN: Readonly<Record<Juxta['signe'], string>> = {
  ':': 'les deux-points',
  ';': 'le point-virgule',
  ',': 'la virgule',
};
const minuscule = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
/** Le lien entre les deux idées, montré sur leurs mots. */
const montrerLien = (l: Lien): string => {
  const [a, b] = [`« ${minuscule(l.a)} »`, `« ${l.b} »`];
  return {
    'une cause': `Pose « pourquoi » après ${a} : ${b} répond.`,
    'une opposition': `Compare ${a} et ${b} : la seconde idée contraste avec la première.`,
    'une addition': `Compare ${a} et ${b} : le second fait s’ajoute au premier.`,
    'un choix': `Compare ${a} et ${b} : on retient l’une ou l’autre action.`,
  }[l.relation];
};
const RESUME_LIEN: Readonly<Record<Relation, string>> = {
  'une cause': 'la fin explique le début',
  'une opposition': 'les deux idées s’opposent',
  'une addition': 'un fait s’ajoute à l’autre',
  'un choix': 'on retient l’une des deux actions',
};
const juxtaLignes: readonly Ligne[] = JUXTAPOSEES.map((j) => ({
  ...j,
  texte: texteJuxta(j),
  mode: 'juxtaposition',
  repere: `seulement ${SIGNES_LIEN[j.signe]}, sans mot de liaison`,
}));
const coordLignes: readonly Ligne[] = COORDONNEES.map((c) => ({
  ...c,
  texte: texteCoord(c),
  mode: 'coordination',
  repere: `« ${c.mot} » relie les propositions`,
}));

function liensDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const c = rng.pick(COORDONNEES);
      return qcm(
        rng,
        c.relation,
        pickN(
          rng,
          RELATIONS.filter((r) => r !== c.relation),
          2,
        ).map((r) => [r, WHY_MOT[relationDe(c.mot)]] as const),
        {
          prompt: `Dans « ${texteCoord(c)} », quel lien exprime « ${c.mot} » ?`,
          hint: 'Reformule la phrase avec tes propres mots.',
          etapes: [montrerLien(c), `Retiens ceci : ${WHY_MOT[c.relation]}`],
        },
      );
    }
    case 2: {
      const x = rng.pick(rng.pick([juxtaLignes, coordLignes]));
      const r2 = rng.pick((['une cause', 'une opposition'] as const).filter((r) => r !== x.relation));
      const preuve = `Observe : ${x.repere}.`;
      return qcm(
        rng,
        libelleLien(x.mode, x.relation),
        [
          [libelleLien(autreMode(x.mode), x.relation), preuve],
          [libelleLien(x.mode, r2), 'Relis les deux idées : ce n’est pas ce lien.'],
          [libelleLien(autreMode(x.mode), r2), preuve],
        ],
        {
          prompt: `Dans « ${x.texte} », comment les propositions sont-elles liées, et pour quel effet ?`,
          hint: 'Regarde s’il y a un mot de liaison, puis compare les deux idées.',
          etapes: [preuve, montrerLien(x)],
        },
      );
    }
    case 3: {
      const c = rng.pick(COORDONNEES);
      const accepted = c.mot === 'ou' ? ['ou', 'ou bien'] : [c.mot];
      return saisie(
        accepted,
        [
          ...(['car', 'mais', 'et', 'ou'] as const)
            .filter((m) => m !== c.mot)
            .map((m) => [m, WHY_MOT[relationDe(m)]] as const),
          ['donc', '« donc » n’est pas une conjonction de coordination.'],
          ['parce que', '« parce que » est un mot subordonnant, pas une conjonction de coordination.'],
        ],
        {
          prompt: `Écris la conjonction de coordination qui exprime ${c.relation} : « ${c.a} … ${c.b}. »`,
          hint: 'Pense à la liste des conjonctions de coordination, puis essaie-les.',
          etapes: [montrerLien(c), `Essaie les mots mais, ou, et, car : un seul exprime ${c.relation}.`],
        },
      );
    }
    case 4: {
      const j = rng.pick(JUXTAPOSEES);
      const mot = motDe(j);
      const phrase = (m: string, virgule = ',') => `${j.a}${virgule} ${m} ${j.b}.`;
      const autre = mot === 'car' ? 'mais' : 'car';
      // Le point-virgule d’origine peut rester devant la conjonction.
      const gardes = j.signe === ';' ? [phrase(mot, ' ;'), phrase(mot, ';')] : [];
      return saisie(
        ecritures(phrase(mot), phrase(mot, ''), ...gardes),
        [
          [phrase(autre), 'Relis les deux idées : ce mot n’exprime pas leur lien.'],
          [phrase('donc'), '« donc » n’est pas une conjonction de coordination.'],
          [phrase('et'), '« et » ajoute seulement : il ne dit pas le lien caché.'],
        ],
        {
          prompt: `Transforme la phrase avec « car » ou « mais », selon le lien caché : « ${texteJuxta(j)} »`,
          hint: 'La seconde idée explique-t-elle la première, ou la contredit-elle ?',
          etapes: [montrerLien(j), `Remplace ${SIGNES_LIEN[j.signe]} par « ${mot} », qui exprime ${j.relation}.`],
        },
      );
    }
    default: {
      const lignes = rng.shuffle([
        rng.pick(juxtaLignes),
        rng.pick(coordLignes),
        rng.pick(rng.pick([juxtaLignes, coordLignes])),
      ]);
      return completer(
        lignes.flatMap((l, i) => [
          aChoisir(`Ligne ${i + 1}, construction :`, MODES, l.mode),
          aChoisir(`Ligne ${i + 1}, lien :`, RELATIONS, l.relation),
        ]),
        {
          prompt: 'Lis le texte. Pour chaque ligne, choisis la construction et le lien exprimé.',
          figure: texte(lignes.map((l) => l.texte)),
          hint: 'Sans mot de liaison, tu dois deviner le lien en comparant les idées.',
          etapes: bullesLignes(
            lignes.map((l) => `${l.repere} ; ${RESUME_LIEN[l.relation]}`),
            1,
          ),
        },
      );
    }
  }
}

// ───────────────────────── Notions du chapitre ─────────────────────────

export const F5_PHRASE: readonly Skill[] = [
  notion({
    id: 'f5-ponctuation',
    title: 'Le rôle des signes de ponctuation',
    memo: [
      'La **ponctuation** organise la phrase : elle sépare, encadre ou annonce des groupes de mots.',
      'Une virgule détache un **complément circonstanciel** placé en tête.',
      'Les deux-points annoncent une **énumération**, une explication ou des paroles.',
    ],
    faits: faitsComprendre5e(
      'ponctuation-programme',
      'phrase-graphique',
      'point-final',
      'point-exclamation',
      'point-interrogation',
      'virgule',
      'virgule-detachement',
      'point-virgule',
      'deux-points',
      'suspension',
      'guillemets',
      'parentheses',
      'ponctuation-forte',
      'guillemets-lecteur',
    ),
    sens: SENS_COMPRENDRE_5E.ponctuation,
    generate: ponctuationDraft,
  }),
  notion({
    id: 'f5-types-phrases',
    title: 'Les types de phrases et leurs effets',
    memo: [
      'Les trois **types de phrases** sont déclaratif, interrogatif et impératif.',
      'La construction donne le type, mais l’effet peut changer : une question peut demander une action.',
    ],
    faits: faitsComprendre5e(
      'types-programme',
      'trois-types',
      'ordre-indirect',
      'ordre-futur',
      'interrogation-indirecte',
      'imperatif-subjonctif',
      'exclamation-forme',
    ),
    sens: SENS_COMPRENDRE_5E.types,
    generate: typesDraft,
  }),
  notion({
    id: 'f5-formes-phrases',
    title: 'Les formes exclamative et négative',
    memo: [
      'La **forme négative** emploie des mots comme ne et pas, plus, jamais, rien ou personne.',
      'La **forme exclamative** exprime une émotion et finit par un point d’exclamation.',
      'Ces formes s’ajoutent au type de la phrase et peuvent se cumuler.',
    ],
    faits: faitsComprendre5e(
      'formes-programme',
      'negation',
      'negation-pronom',
      'negation-rien',
      'negation-adverbes',
      'article-negation',
      'exclamative',
      'exclamative-emotion',
      'mots-exclamatifs',
      'determinant-exclamatif',
      'cumul',
    ),
    sens: SENS_COMPRENDRE_5E.formes,
    generate: formesDraft,
  }),
  notion({
    id: 'f5-phrase-non-verbale',
    title: 'Phrase simple, complexe ou non verbale',
    memo: [
      'La **phrase simple** a un verbe conjugué ; la **phrase complexe** en a au moins deux.',
      'La **phrase non verbale** n’a aucun verbe conjugué : « Prudence sur la route ».',
    ],
    faits: faitsComprendre5e(
      'simple-programme',
      'simple-complexe',
      'complexe',
      'proposition',
      'non-verbale',
      'sujet-ellipse',
    ),
    sens: SENS_COMPRENDRE_5E.phrases,
    generate: sortesDraft,
  }),
  notion({
    id: 'f5-juxtaposition-coordination',
    title: 'Juxtaposition et coordination : les effets',
    memo: [
      'La **juxtaposition** place deux propositions côte à côte : le lien reste caché.',
      'La **coordination** le dit avec une **conjonction de coordination** : car, mais, et, ou.',
    ],
    faits: faitsComprendre5e(
      'juxta-programme',
      'coordonnants-programme',
      'juxtaposition',
      'juxta-cause',
      'coordination',
      'mais',
      'car',
      'et',
      'ou',
      'donc',
    ),
    sens: SENS_COMPRENDRE_5E.liens,
    generate: liensDraft,
  }),
];
