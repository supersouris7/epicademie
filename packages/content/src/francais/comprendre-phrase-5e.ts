import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import {
  ACTES,
  COMPLEXES,
  COMPLEXES_PIEGES,
  COORDONNEES,
  EMPLOIS,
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
  type GroupeActe,
  type Phrase,
  type Relation,
  type Signe,
  type Sorte,
  type TypePhrase,
  type Usage,
} from './comprendre-phrase-5e.donnees.ts';
import { aChoisir, aEcrire, completer, ecritures, notion, qcm, relier, saisie, texte } from './grammaire-5e-outils.ts';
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

const METHODE_SIGNE = 'Regarde ce qui se trouve avant et après le signe.';
const QUESTION_SIGNE = 'Demande-toi s’il termine, sépare, encadre ou annonce quelque chose.';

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
          prompt: `Quel est le rôle ${duNom(info.nom)} « ${info.symbole} » ?`,
          hint: 'Imagine une phrase écrite avec ce signe.',
          etapes: ['Imagine une phrase qui contient ce signe.', QUESTION_SIGNE],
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
          prompt: `Dans « ${x.texte} », quel est le rôle ${nom} ?`,
          hint: 'Lis la phrase à voix haute et arrête-toi sur le signe.',
          etapes: [METHODE_SIGNE, QUESTION_SIGNE],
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
          etapes: ['Repère chaque signe de la phrase.', 'Cherche celui qui joue le rôle demandé.'],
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
          etapes: [METHODE_SIGNE, 'Associe d’abord les rôles faciles, puis compare les autres.'],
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
          etapes: [METHODE_SIGNE, `À la ligne ${n + 1}, relève les mots placés avant la virgule.`],
        },
      );
    }
  }
}

// ───────────────────────── 2. Les types de phrases ─────────────────────────

/** Bulle qui dit quoi faire avant de donner l’explication. */
const observer = (preuve: string) => `Observe ceci : ${preuve.charAt(0).toLowerCase()}${preuve.slice(1)}`;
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
        faux.map((p) => [p.texte, p.preuve] as const),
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
        TYPES_PHRASE.filter((t) => t !== p.type).map((t) => [t, p.preuve] as const),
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
          etapes: [
            'Observe d’abord la construction de la phrase pour trouver son type.',
            'Demande-toi ensuite si on attend une réponse ou une action.',
          ],
        },
      );
    }
    default: {
      const indirect = rng.pick<GroupeActe>(['demandeParQuestion', 'ordreParAffirmation']);
      const autres = (Object.keys(ACTES) as GroupeActe[]).filter((g) => g !== indirect);
      const noms = rng.shuffle([indirect, ...pickN(rng, autres, 3)]);
      const lignes = noms.map((g) => rng.pick(ACTES[g]));
      const n = noms.indexOf(indirect);
      return completer(
        [
          ...lignes.map((a, i) => aChoisir(`Ligne ${i + 1}, type :`, TYPES_PHRASE, a.type)),
          aChoisir(`Effet de la ligne ${n + 1} :`, ['informer', 'questionner', 'faire agir'], at(lignes, n).effet),
        ],
        {
          prompt: `Lis le texte. Indique le type de chaque phrase, puis l’effet cherché à la ligne ${n + 1}.`,
          figure: texte(lignes.map((a) => a.texte)),
          hint: 'Le type se voit dans la construction ; l’effet dépend de ce qu’on attend du lecteur.',
          etapes: [
            'Observe la construction de chaque phrase pour trouver son type.',
            `Pour la ligne ${n + 1}, demande-toi quelle réaction la phrase attend.`,
          ],
        },
      );
    }
  }
}

// ───────────────────────── 3. Les formes de phrases ─────────────────────────

const DEF_FORMES = 'Cherche les mots de négation, puis le point d’exclamation.';
const preuveForme = (f: Forme): string =>
  ({
    négative: 'Des mots de négation encadrent ou entourent le verbe.',
    exclamative: 'Le point d’exclamation exprime une émotion, sans négation.',
    'négative et exclamative': 'La phrase a une négation et un point d’exclamation.',
    'aucune des deux': 'La phrase n’a ni négation ni point d’exclamation.',
  })[f];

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
          etapes: [DEF_FORMES, observer(preuveForme(forme))],
        },
      );
    }
    case 3:
    case 4: {
      const n = rng.pick(level === 3 ? NEGATIONS : NEGATIONS_PIEGES);
      return saisie(ecritures(n.negative), n.pieges, {
        prompt: `Transforme à la forme négative avec « ${n.mots} » : « ${n.positive} »`,
        hint:
          level === 3
            ? 'La négation écrite compte deux mots, placés autour du verbe.'
            : n.mots === 'ne … pas'
              ? 'Surveille le petit mot placé devant le nom, et la place de « pas ».'
              : 'Un des mots demandés peut remplacer un mot de la phrase de départ.',
        etapes: ['Repère le verbe conjugué.', 'Place les mots de négation, sans oublier le premier.'],
      });
    }
    default: {
      const e = rng.pick(EXCLAMATIONS);
      const autres = pickN(
        rng,
        FORMEES.filter((x) => x.texte !== e.texte),
        3,
      );
      const lignes = rng.shuffle([{ texte: e.texte, forme: 'exclamative' as Forme, type: 'déclaratif' }, ...autres]);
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
          etapes: [DEF_FORMES, `À la ligne ${n + 1}, observe le premier mot de la phrase.`],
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
          etapes: [
            'Essaie de changer le temps : seuls les verbes conjugués changent.',
            'Relève-les dans l’ordre de lecture.',
          ],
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
          etapes: [DEF_SORTES, 'Additionne les verbes trouvés ligne par ligne.'],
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
interface Ligne {
  readonly texte: string;
  readonly mode: Mode;
  readonly relation: Relation;
}
const juxtaLignes: readonly Ligne[] = JUXTAPOSEES.map((j) => ({
  texte: texteJuxta(j),
  mode: 'juxtaposition',
  relation: j.relation,
}));
const coordLignes: readonly Ligne[] = COORDONNEES.map((c) => ({
  texte: texteCoord(c),
  mode: 'coordination',
  relation: c.relation,
}));
const METHODE_LIEN = 'Cherche un mot de liaison entre les deux propositions.';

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
          etapes: ['Repère le mot qui relie les deux propositions.', `Retiens ceci : ${WHY_MOT[c.relation]}`],
        },
      );
    }
    case 2: {
      const x = rng.pick(rng.pick([juxtaLignes, coordLignes]));
      const r2 = rng.pick((['une cause', 'une opposition'] as const).filter((r) => r !== x.relation));
      const preuve =
        x.mode === 'juxtaposition'
          ? 'Observe : seul un signe sépare les propositions, le lien reste caché.'
          : 'Observe le mot de liaison : il exprime lui-même le lien.';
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
          etapes: [METHODE_LIEN, preuve],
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
          etapes: [
            'Retrouve la liste : mais, ou, et, or, ni, car.',
            `Choisis celle qui exprime ${c.relation} entre les deux idées.`,
          ],
        },
      );
    }
    case 4: {
      const j = rng.pick(JUXTAPOSEES);
      const mot = motDe(j);
      const phrase = (m: string, virgule = ',') => `${j.a}${virgule} ${m} ${j.b}.`;
      const autre = mot === 'car' ? 'mais' : 'car';
      return saisie(
        ecritures(phrase(mot), phrase(mot, '')),
        [
          [phrase(autre), 'Relis les deux idées : ce mot n’exprime pas leur lien.'],
          [phrase('donc'), '« donc » n’est pas une conjonction de coordination.'],
          [phrase('et'), '« et » ajoute seulement : il ne dit pas le lien caché.'],
        ],
        {
          prompt: `Transforme la phrase avec « car » ou « mais », selon le lien caché : « ${texteJuxta(j)} »`,
          hint: 'La seconde idée explique-t-elle la première, ou la contredit-elle ?',
          etapes: [
            'Compare les deux idées de la phrase.',
            `Choisis « ${mot} », qui exprime ${j.relation}, et enlève le signe.`,
          ],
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
          etapes: [METHODE_LIEN, 'Compare ensuite les deux idées de chaque ligne.'],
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
      'mieux-programme',
      'phrase-graphique',
      'point-final',
      'point-exclamation',
      'point-interrogation',
      'virgule',
      'point-virgule',
      'deux-points',
      'suspension',
      'guillemets',
      'parentheses',
      'cc-deplace',
      'ponctuation-forte',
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
      'coordination',
      'parataxe',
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
