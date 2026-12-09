import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Skill } from '../types.ts';
import { aChoisir, aEcrire, bullesLignes, completer, ecritures, qcm, saisie, texte } from './grammaire-5e-outils.ts';
import { groupeEcrit, notion4e } from './grammaire-4e-outils.ts';
import { at, avecOuSansAccents, pickN } from './outils.ts';
import {
  APPOSITIONS,
  AUTRES_DETAILS,
  CONJ,
  DOUBLES_CC,
  ECRITURES_FONCTION,
  ETENDUS,
  GROUPES_CC,
  PRONOMS_COMPOSES,
  PRONOMS_SIMPLES,
  PROPOSITIONS_CC,
  SENS_FONCTIONS_4E,
  SI_QUESTIONS,
  SUB_COURANTES,
  SUB_RARES,
  faitsFonctions4e,
  type Circonstancielle,
  type Conj,
  type Mot,
  type Detail,
  type Etendu,
  type FonctionGroupe,
  type FonctionSub,
  type Subordonnee,
  type Valeur,
} from './fonctions-4e.donnees.ts';

/**
 * Chapitre « Fonctions » (4e). Programme de français du cycle 4 (BO n° 10 de 2026), quatrième :
 * « Connaitre les différents constituants d’une phrase ».
 */

// ───────────────────────── 1. Fonctions des subordonnées ─────────────────────────

const FONCTIONS_SUB = Object.keys(ECRITURES_FONCTION) as FonctionSub[];
const WHY_SUB: Readonly<Record<FonctionSub, string>> = {
  sujet: 'Un sujet commande l’accord du verbe et peut être remplacé par « cela ».',
  'attribut du sujet': 'Un attribut suit un verbe comme « être » et dit ce qu’est le sujet.',
  'complément d’objet direct': 'Un COD complète directement un verbe et peut être remplacé par « cela ».',
  'complément du nom': 'Ici, il faudrait une proposition en « que » qui dise le contenu d’un nom.',
  épithète: 'Une épithète est liée directement à un nom, sans virgule.',
  apposition: 'Une apposition est détachée par des virgules ou annoncée après deux points.',
  'complément circonstanciel':
    'Un complément circonstanciel précise le moment ou la cause, et peut souvent se déplacer.',
};
/** La preuve en quelques mots, pour une ligne d’un texte. */
const RAISON_SUB: Readonly<Record<FonctionSub, string>> = {
  sujet: '« cela » la remplace devant le verbe',
  'attribut du sujet': 'après « est », elle parle du sujet',
  'complément d’objet direct': '« cela » la remplace après le verbe',
  'complément du nom': 'elle dit le contenu d’un nom',
  épithète: 'elle précise un nom, sans virgule',
  apposition: 'une virgule ou les deux points la détachent',
  'complément circonstanciel': 'elle se déplace ou s’enlève',
};
const etapesSub = (x: Subordonnee) => [`Repère la proposition : « ${x.sub} ».`, x.preuve];

function saisieFonction(x: Subordonnee, banque: readonly FonctionSub[], hint: Rich): QuestionDraft {
  const noms = ECRITURES_FONCTION[x.fonction];
  const precisees = noms.flatMap((nom) => x.precisions.map((p) => `${nom} ${p}`));
  return saisie(
    [...new Set([...noms, ...precisees].flatMap((e) => avecOuSansAccents(e)))],
    banque.filter((f) => f !== x.fonction).map((f) => [f, WHY_SUB[f]] as const),
    {
      prompt: `Écris la fonction de la proposition « ${x.sub} ».`,
      figure: texte([x.phrase]),
      hint,
      etapes: etapesSub(x),
    },
  );
}

function fonctionsSubDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
    case 2: {
      const x = rng.pick(level === 1 ? SUB_COURANTES : [...SUB_COURANTES, ...SUB_RARES]);
      const courantes: FonctionSub[] = ['complément d’objet direct', 'épithète', 'complément circonstanciel'];
      const faux =
        level === 1
          ? courantes.filter((f) => f !== x.fonction)
          : pickN(
              rng,
              FONCTIONS_SUB.filter((f) => f !== x.fonction),
              3,
            );
      return qcm(
        rng,
        x.fonction,
        faux.map((f) => [f, WHY_SUB[f]] as const),
        {
          prompt:
            level === 1
              ? `Dans « ${x.phrase} », quelle est la fonction de « ${x.sub} » ?`
              : `Choisis la fonction de « ${x.sub} » dans « ${x.phrase} »`,
          hint: 'Essaie de remplacer, de déplacer ou d’enlever la proposition.',
          etapes: etapesSub(x),
        },
      );
    }
    case 3:
      return saisieFonction(
        rng.pick(SUB_COURANTES),
        ['complément d’objet direct', 'épithète', 'complément circonstanciel'],
        'Demande-toi si elle complète un verbe, un nom, ou toute la phrase.',
      );
    case 4:
      return saisieFonction(
        rng.pick(SUB_RARES),
        ['complément d’objet direct', 'sujet', 'attribut du sujet', 'complément du nom', 'apposition', 'épithète'],
        'Observe le verbe, les virgules et le nom voisin.',
      );
    default: {
      const lignes = rng.shuffle([...pickN(rng, SUB_COURANTES, 2), ...pickN(rng, SUB_RARES, 2)]);
      return completer(
        lignes.map((x, i) => aChoisir(`Ligne ${i + 1}, « ${x.sub} » :`, FONCTIONS_SUB, x.fonction)),
        {
          prompt: 'Lis le texte. Choisis la fonction de la proposition citée à chaque ligne.',
          figure: texte(lignes.map((x) => x.phrase)),
          hint: 'Une même fonction peut revenir. Les virgules comptent.',
          etapes: bullesLignes(
            lignes.map((x) => RAISON_SUB[x.fonction]),
            2,
          ),
        },
      );
    }
  }
}

// ───────────────────────── 2. Opposition et condition ─────────────────────────

const WHY_VALEUR: Readonly<Record<Valeur, string>> = {
  opposition: 'Une opposition présente un contraste ou un obstacle qui n’empêche pas l’action.',
  condition: 'Une condition dit ce qui doit se réaliser pour que l’action ait lieu.',
  cause: 'Une cause dit pourquoi l’action se produit.',
  temps: 'Un complément de temps dit quand l’action se produit.',
};
const VALEURS: readonly Valeur[] = ['opposition', 'condition', 'cause', 'temps'];
const NOM_VALEUR: Readonly<Record<Valeur, string>> = {
  opposition: 'd’opposition',
  condition: 'de condition',
  cause: 'de cause',
  temps: 'de temps',
};
const ECRITURES_VALEUR: Readonly<Record<Valeur, readonly string[]>> = {
  opposition: ['opposition', 'l’opposition', 'd’opposition', 'concession', 'la concession', 'de concession'],
  condition: ['condition', 'la condition', 'de condition', 'hypothèse', 'l’hypothèse', 'd’hypothèse'],
  cause: ['cause', 'la cause', 'de cause'],
  temps: ['temps', 'le temps', 'de temps'],
};
const QUESTION_VALEUR: Readonly<Record<Valeur, string>> = {
  opposition: 'un contraste ou un obstacle surmonté',
  condition: 'ce qui est nécessaire pour que l’action ait lieu',
  cause: 'la raison de l’action',
  temps: 'le moment de l’action',
};
const etapesValeur = (c: Circonstancielle) => [
  `Repère le mot qui ouvre le groupe : « ${c.mot} ».`,
  `Demande-toi ce que « ${c.groupe} » exprime : ${QUESTION_VALEUR[c.valeur]}.`,
];

function oppositionDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const c = rng.pick(PROPOSITIONS_CC.filter((x) => x.valeur === 'opposition' || x.valeur === 'condition'));
      const faux: Valeur[] = [c.valeur === 'opposition' ? 'condition' : 'opposition', 'temps'];
      return qcm(
        rng,
        c.valeur,
        faux.map((v) => [v, WHY_VALEUR[v]] as const),
        {
          prompt: `Dans « ${c.phrase} », que marque « ${c.groupe} » ?`,
          hint: 'Regarde le mot qui ouvre la proposition.',
          etapes: etapesValeur(c),
        },
      );
    }
    case 2: {
      const c = rng.pick(PROPOSITIONS_CC);
      return qcm(
        rng,
        `complément circonstanciel ${NOM_VALEUR[c.valeur]}`,
        VALEURS.filter((v) => v !== c.valeur).map(
          (v) => [`complément circonstanciel ${NOM_VALEUR[v]}`, WHY_VALEUR[v]] as const,
        ),
        {
          prompt: `Choisis le sens de « ${c.groupe} » dans « ${c.phrase} »`,
          hint: 'Compare le sens des deux parties de la phrase.',
          etapes: etapesValeur(c),
        },
      );
    }
    case 3: {
      const c = rng.pick(DOUBLES_CC);
      const autre = c.phrase.slice(0, c.phrase.indexOf(','));
      return saisie(
        groupeEcrit(c.groupe),
        [
          [autre, 'Ce groupe indique un moment ou un lieu : cherche l’autre circonstance.'],
          [c.mot, 'Écris le complément en entier, pas seulement son premier mot.'],
          [c.phrase, 'Écris seulement le complément demandé.'],
        ],
        {
          prompt: `Écris le complément circonstanciel ${NOM_VALEUR[c.valeur]}.`,
          figure: texte([c.phrase]),
          hint: 'La phrase contient deux circonstances : trouve celle que la consigne demande.',
          etapes: etapesValeur(c),
        },
      );
    }
    case 4: {
      const c = rng.pick(GROUPES_CC);
      return saisie(
        ECRITURES_VALEUR[c.valeur].flatMap((e) => avecOuSansAccents(e)),
        VALEURS.filter((v) => v !== c.valeur).map((v) => [v, WHY_VALEUR[v]] as const),
        {
          prompt: `Écris le sens du complément « ${c.groupe} » : un seul mot.`,
          figure: texte([c.phrase]),
          hint: 'Ce complément n’a pas de verbe : reformule-le avec une proposition.',
          etapes: etapesValeur(c),
        },
      );
    }
    default: {
      const q = rng.pick(SI_QUESTIONS);
      const lignes = rng.shuffle([
        ...[
          rng.pick(DOUBLES_CC.filter((x) => x.valeur === 'opposition')),
          rng.pick(DOUBLES_CC.filter((x) => x.valeur === 'condition')),
          rng.pick(PROPOSITIONS_CC.filter((x) => x.valeur === 'cause' || x.valeur === 'temps')),
        ].map((c) => ({
          phrase: c.phrase,
          groupe: c.groupe,
          bon: c.valeur,
          raison: `« ${c.mot} » exprime ${QUESTION_VALEUR[c.valeur]}`,
        })),
        {
          phrase: q.phrase,
          groupe: q.groupe,
          bon: 'question indirecte',
          raison: '« si » rapporte une question après un verbe',
        },
      ]);
      return completer(
        lignes.map((l, i) => aChoisir(`Ligne ${i + 1}, « ${l.groupe} » :`, [...VALEURS, 'question indirecte'], l.bon)),
        {
          prompt: 'Lis le texte. Choisis ce qu’exprime le groupe cité à chaque ligne.',
          figure: texte(lignes.map((l) => l.phrase)),
          hint: 'Attention : un même mot peut avoir deux emplois.',
          etapes: bullesLignes(
            lignes.map((l) => l.raison),
            2,
          ),
        },
      );
    }
  }
}

// ───────────────────────── 3. Apposition ─────────────────────────

const FONCTIONS_GROUPE: readonly FonctionGroupe[] = [
  'apposition',
  'épithète',
  'complément du nom',
  'attribut du sujet',
];
const WHY_GROUPE: Readonly<Record<FonctionGroupe, string>> = {
  apposition: 'Une apposition est détachée de son support par une virgule.',
  épithète: 'Une épithète touche le nom, sans préposition ni virgule.',
  'complément du nom': 'Un complément du nom est souvent relié au nom par une préposition, comme « de ».',
  'attribut du sujet': 'Un attribut passe par un verbe comme « être » ou « sembler ».',
};
const RAISON_GROUPE: Readonly<Record<FonctionGroupe, string>> = {
  apposition: 'une virgule détache le groupe',
  épithète: 'le groupe touche le nom',
  'complément du nom': 'une préposition relie le groupe au nom',
  'attribut du sujet': 'un verbe relie le groupe au sujet',
};
const preuveGroupe = (d: Detail): string => {
  switch (d.fonction) {
    case 'apposition':
      return `Remarque la virgule qui détache « ${d.groupe} » de « ${d.support[0]} ».`;
    case 'épithète':
      return `Vérifie : « ${d.groupe} » touche « ${d.support[0]} », sans virgule ni verbe.`;
    case 'complément du nom':
      return `Repère la préposition dans « ${d.groupe} » : elle le relie à « ${d.support[0]} ».`;
    default:
      return `Repère le verbe placé entre « ${d.support[0]} » et « ${d.groupe} ».`;
  }
};

function appositionDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const bon = rng.pick(APPOSITIONS);
      const faux = pickN(rng, AUTRES_DETAILS, 2);
      return qcm(
        rng,
        bon.phrase,
        faux.map((d) => [d.phrase, `Ici, « ${d.groupe} » a la fonction ${d.fonction}, sans virgule.`] as const),
        {
          prompt: 'Dans quelle phrase y a-t-il une apposition ?',
          hint: 'Cherche un groupe mis à part par la ponctuation.',
          etapes: ['Cherche les virgules dans chaque phrase.', preuveGroupe(bon)],
        },
      );
    }
    case 2: {
      const d = rng.pick(rng.int(0, 1) === 0 ? APPOSITIONS : AUTRES_DETAILS);
      return qcm(
        rng,
        d.fonction,
        FONCTIONS_GROUPE.filter((f) => f !== d.fonction).map((f) => [f, WHY_GROUPE[f]] as const),
        {
          prompt: `Dans « ${d.phrase} », quelle est la fonction de « ${d.groupe} » ?`,
          hint: 'Regarde ce qui sépare ou relie le groupe et le nom.',
          etapes: [`Cherche ce que précise le groupe : « ${d.support[0]} ».`, preuveGroupe(d)],
        },
      );
    }
    case 3: {
      const d = rng.pick(APPOSITIONS);
      return saisie(
        groupeEcrit(d.groupe),
        [
          [d.support[0], 'C’est le support : écris le groupe qui lui ajoute une information.'],
          [d.phrase, 'Écris seulement le groupe apposé.'],
        ],
        {
          prompt: 'Écris le groupe apposé de cette phrase.',
          figure: texte([d.phrase]),
          hint: 'Une ou deux virgules entourent ce groupe.',
          etapes: ['Repère la virgule qui isole un groupe.', preuveGroupe(d)],
        },
      );
    }
    case 4: {
      const d = rng.pick(APPOSITIONS);
      return saisie(
        d.support.flatMap((s) => ecritures(s)),
        [
          [d.groupe, 'C’est l’apposition : écris le groupe qu’elle précise.'],
          [d.phrase, 'Écris seulement le groupe nominal support.'],
        ],
        {
          prompt: `Écris le groupe nominal que précise l’apposition « ${d.groupe} ».`,
          figure: texte([d.phrase]),
          hint: 'Le support peut venir avant ou après l’apposition.',
          etapes: [`Demande-toi qui, ou quoi, est « ${d.groupe} ».`, preuveGroupe(d)],
        },
      );
    }
    default: {
      const lignes = rng.shuffle([...pickN(rng, APPOSITIONS, 2), ...pickN(rng, AUTRES_DETAILS, 2)]);
      return completer(
        lignes.map((d, i) => aChoisir(`Ligne ${i + 1}, « ${d.groupe} » :`, FONCTIONS_GROUPE, d.fonction)),
        {
          prompt: 'Lis le texte. Choisis la fonction du groupe cité à chaque ligne.',
          figure: texte(lignes.map((d) => d.phrase)),
          hint: 'Observe les virgules, les prépositions et les verbes.',
          etapes: bullesLignes(
            lignes.map((d) => RAISON_GROUPE[d.fonction]),
            2,
          ),
        },
      );
    }
  }
}

// ───────────────────────── 4. Groupe nominal étendu ─────────────────────────

const FONCTIONS_GN = ['sujet', 'complément d’objet direct', 'complément circonstanciel', 'attribut du sujet'] as const;
const WHY_GN: Readonly<Record<string, string>> = {
  épithète: 'Une épithète est reliée au nom directement, sans préposition.',
  'complément du nom': 'Un complément du nom passe ici par une préposition.',
  apposition: 'Une apposition est détachée du groupe par une virgule.',
  'attribut du sujet': 'Un attribut est relié au sujet par un verbe comme « être ».',
};
const noyauDe = (e: Etendu) => `Cherche le nom que tout le groupe précise : « ${e.noyau} ».`;
const preuveGn = (e: Etendu): string => {
  switch (e.fonction) {
    case 'sujet':
      return 'Remplace tout le groupe par un pronom sujet : il commande le verbe.';
    case 'complément d’objet direct':
      return 'Remplace tout le groupe par « cela », juste après le verbe.';
    case 'attribut du sujet':
      return 'Repère le verbe qui relie ce groupe au sujet.';
    default:
      return 'Enlève ce groupe : la phrase reste correcte.';
  }
};

function gnDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const e = rng.pick(ETENDUS);
      const dernier = at(e.complement.split(' '), e.complement.split(' ').length - 1);
      return qcm(
        rng,
        e.noyau,
        [
          [e.epithete, 'C’est une épithète : on peut l’enlever.'],
          [dernier, `Ce nom appartient à l’expansion « ${e.complement} ».`],
        ],
        {
          prompt: `Quel est le nom noyau du groupe « ${e.gn} » ?`,
          hint: 'Enlève les expansions : un nom reste avec son déterminant.',
          etapes: [`Enlève « ${e.complement} » et « ${e.epithete} ».`, noyauDe(e)],
        },
      );
    }
    case 2: {
      const part = rng.pick(['epithete', 'complement', 'relative'] as const);
      const x = rng.pick(part === 'relative' ? ETENDUS.filter((e) => e.relative) : ETENDUS);
      const groupe = (part === 'relative' ? x.relative : x[part]) ?? '';
      const bon = part === 'complement' ? 'complément du nom' : 'épithète';
      return qcm(
        rng,
        bon,
        Object.keys(WHY_GN)
          .filter((f) => f !== bon)
          .map((f) => [f, WHY_GN[f] ?? ''] as const),
        {
          prompt: `Dans « ${x.gn} », quelle est la fonction de « ${groupe} » ?`,
          hint: 'Regarde comment ce groupe se rattache au nom noyau.',
          etapes: [
            noyauDe(x),
            part === 'complement'
              ? `Repère la préposition qui ouvre « ${groupe} ».`
              : `Vérifie que « ${groupe} » se rattache au nom sans préposition ni virgule.`,
          ],
        },
      );
    }
    case 3: {
      const e = rng.pick(ETENDUS);
      return saisie(
        groupeEcrit(e.complement),
        [
          [e.epithete, 'C’est une épithète : cherche l’expansion qui passe par une préposition.'],
          [e.noyau, 'C’est le noyau : écris le complément qui le précise.'],
          [e.gn, 'Écris seulement le complément du nom.'],
        ],
        {
          prompt: `Écris le complément du nom « ${e.noyau} ».`,
          figure: texte([e.phrase]),
          hint: 'Il commence par une préposition, parfois cachée dans « du » ou « des ».',
          etapes: [noyauDe(e), `Repère la préposition qui suit : elle ouvre « ${e.complement} ».`],
        },
      );
    }
    case 4: {
      const e = rng.pick(ETENDUS);
      return saisie(
        groupeEcrit(e.gn),
        [
          [e.noyau, 'Écris le groupe entier, avec son déterminant et ses expansions.'],
          [e.phrase, 'Écris seulement le groupe nominal demandé.'],
        ],
        {
          prompt: `Écris en entier le groupe nominal construit autour de « ${e.noyau} ».`,
          figure: texte([e.phrase]),
          hint: 'Pars du déterminant et garde tout ce qui précise le noyau.',
          etapes: [noyauDe(e), `Prends toutes ses expansions, dont « ${e.complement} ».`],
        },
      );
    }
    default: {
      const e = rng.pick(ETENDUS);
      return completer(
        [
          aEcrire('Nom noyau du groupe cité :', e.noyau),
          aEcrire('Son complément du nom :', e.complement),
          aChoisir('Fonction de tout le groupe :', FONCTIONS_GN, e.fonction),
        ],
        {
          prompt: `Observe le groupe nominal « ${e.gn} », puis réponds.`,
          figure: texte([e.phrase]),
          hint: 'Trouve le centre du groupe, puis son rôle dans la phrase.',
          etapes: [noyauDe(e), preuveGn(e)],
        },
      );
    }
  }
}
// ───────────────────────── 5. Conjonctions et pronoms relatifs ─────────────────────────

const CLASSES = [
  'conjonction de subordination',
  'pronom relatif',
  'préposition',
  'conjonction de coordination',
] as const;
const WHY_CLASSE: Readonly<Record<string, string>> = {
  'conjonction de subordination': 'Une conjonction de subordination ne reprend aucun nom.',
  'pronom relatif': 'Un pronom relatif reprend un nom placé avant lui.',
  préposition: 'Une préposition introduit un groupe, souvent sans verbe conjugué.',
  'conjonction de coordination': 'Une coordination relie deux éléments de même niveau, comme « mais ».',
};
const mots = (m: { mot: string }) => `Repère la proposition qui commence par « ${m.mot} ».`;
const estConjonction = (m: Mot): m is Conj => 'sens' in m;
const TOUS_SIMPLES = [...CONJ, ...PRONOMS_SIMPLES];

function motsDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const m = rng.pick(TOUS_SIMPLES);
      return qcm(
        rng,
        m.mot,
        m.autres.map((a) => [a, `« ${a} » n’ouvre aucune proposition.`] as const),
        {
          prompt: `Quel mot ou groupe de mots introduit la subordonnée dans « ${m.phrase} » ?`,
          hint: 'Cherche où commence la seconde proposition.',
          etapes: ['Trouve les deux verbes conjugués.', mots(m)],
        },
      );
    }
    case 2: {
      const relatif = rng.int(0, 1) === 0;
      const m = rng.pick(relatif ? PRONOMS_SIMPLES : CONJ);
      const bon = relatif ? 'pronom relatif' : 'conjonction de subordination';
      return qcm(
        rng,
        bon,
        CLASSES.filter((c) => c !== bon).map((c) => [c, WHY_CLASSE[c] ?? ''] as const),
        {
          prompt: `Dans « ${m.phrase} », choisis la classe de « ${m.mot} ».`,
          hint: 'Demande-toi si ce mot reprend un nom.',
          etapes: [
            mots(m),
            relatif
              ? `Vérifie que « ${m.mot} » reprend un nom placé avant lui.`
              : `Vérifie que « ${m.mot} » ne reprend aucun nom.`,
          ],
        },
      );
    }
    case 3: {
      const m = rng.pick(CONJ);
      return saisie(
        ecritures(m.mot),
        [
          [m.autres[0], 'Ce mot n’ouvre pas la subordonnée.'],
          ...(m.mot.includes(' ')
            ? [['que', 'Écris toute la locution : plusieurs mots forment la conjonction.'] as const]
            : []),
          [m.autres[1], 'Ce mot appartient à une proposition, sans l’introduire.'],
        ],
        {
          prompt: 'Écris la conjonction de subordination, en un ou plusieurs mots.',
          figure: texte([m.phrase]),
          hint: 'Elle ouvre la proposition qui dépend de l’autre.',
          etapes: [
            'Trouve les deux verbes conjugués.',
            `Relève les mots placés au début de la subordonnée : « ${m.mot} ».`,
          ],
        },
      );
    }
    case 4: {
      const m = rng.pick(PRONOMS_COMPOSES);
      const conj = /(^(?:Si|Quand)|\bque\b|\bquand\b)/.exec(m.phrase)?.[0] ?? m.autres[0];
      return saisie(
        ecritures(m.mot),
        [
          [conj, 'C’est une conjonction : elle ne reprend aucun nom.'],
          [m.autres[0], 'Ce mot ne reprend aucun nom pour ouvrir une relative.'],
        ],
        {
          prompt: 'Écris le pronom relatif de cette phrase, en un seul mot.',
          figure: texte([m.phrase]),
          hint: 'Cherche une forme composée qui reprend un nom.',
          etapes: [
            `Cherche le nom repris dans la relative : « ${m.antecedent} ».`,
            `Relève le pronom qui le reprend : « ${m.mot} ».`,
          ],
        },
      );
    }
    default: {
      const lignes = rng.shuffle([...pickN(rng, CONJ, 3), rng.pick([...PRONOMS_SIMPLES, ...PRONOMS_COMPOSES])]);
      const options = [
        'pronom relatif',
        'conjonction de temps',
        'conjonction de cause',
        'conjonction de but',
        'conjonction de condition',
      ];
      const roles = lignes.map((m) => (estConjonction(m) ? `conjonction de ${m.sens}` : 'pronom relatif'));
      return completer(
        lignes.map((m, i) => aChoisir(`Ligne ${i + 1}, « ${m.mot} » :`, options, at(roles, i))),
        {
          prompt: 'Lis le texte. Choisis la classe du mot cité à chaque ligne.',
          figure: texte(lignes.map((m) => m.phrase)),
          hint: 'Vois si le mot reprend un nom, sinon cherche son sens.',
          etapes: bullesLignes(
            lignes.map((m, i) =>
              estConjonction(m)
                ? `« ${m.mot} » exprime : ${at(roles, i).slice('conjonction de '.length)}`
                : `« ${m.mot} » reprend un nom`,
            ),
            2,
          ),
        },
      );
    }
  }
}

export const F4_FONCTIONS: readonly Skill[] = [
  notion4e({
    id: 'f4-fonctions-subordonnees',
    title: 'Fonctions des subordonnées',
    memo: [
      'Une **relative** est souvent **épithète** d’un nom, ou en **apposition** avec des virgules.',
      'Une **conjonctive** en « que » peut être COD, sujet, **attribut du sujet**, complément du nom ou apposition.',
      'Une **circonstancielle** est un **complément circonstanciel**.',
    ],
    faits: faitsFonctions4e(
      'fonctions-sub-programme',
      'conj-sujet',
      'conj-attribut',
      'conj-cod',
      'conj-cdn',
      'conj-apposition',
      'rel-fonctions',
      'rel-virgules',
      'circ-fonction',
      'latin-fonctions',
    ),
    sens: SENS_FONCTIONS_4E.subordonnees,
    generate: fonctionsSubDraft,
  }),
  notion4e({
    id: 'f4-opposition-condition',
    title: 'Compléments d’opposition et de condition',
    memo: [
      'L’**opposition** marque un contraste ou un obstacle surmonté : « malgré la pluie ». On dit aussi **concession**.',
      'La **condition** dit ce qu’il faut pour que l’action ait lieu : « si tu veux ».',
    ],
    faits: faitsFonctions4e(
      'cc-programme',
      'condition',
      'condition-sans-si',
      'concession',
      'alors-que',
      'concession-mots',
      'hypothese-mots',
      'concession-gn',
      'si-interrogatif',
      'locutions-histoire',
    ),
    sens: SENS_FONCTIONS_4E.circonstances,
    generate: oppositionDraft,
  }),
  notion4e({
    id: 'f4-apposition',
    title: 'L’apposition',
    memo: [
      'L’**apposition** ajoute une information à un groupe nominal, son **support**.',
      'Elle en est détachée par une ou deux virgules : « Ma voisine, une cuisinière, chante ».',
    ],
    faits: faitsFonctions4e(
      'cc-programme',
      'apposition-definition',
      'apposition-virgules',
      'apposition-natures',
      'apposition-ville',
      'apposition-latin',
    ),
    sens: SENS_FONCTIONS_4E.apposition,
    generate: appositionDraft,
  }),
  notion4e({
    id: 'f4-groupe-nominal-etendu',
    title: 'Le groupe nominal étendu',
    memo: [
      'Un **groupe nominal étendu** entoure son **nom noyau** d’**expansions**.',
      'Une **épithète** ou un **complément du nom** le précise ; une relative peut aussi être épithète.',
      'Tout le groupe a une fonction dans la phrase.',
    ],
    faits: faitsFonctions4e('gn-programme', 'gn-noyau', 'epithete', 'complement-nom', 'relative-epithete', 'precision'),
    sens: SENS_FONCTIONS_4E.groupeNominal,
    generate: gnDraft,
  }),
  notion4e({
    id: 'f4-mots-subordonnants',
    title: 'Conjonctions de subordination et pronoms relatifs',
    memo: [
      'Une **conjonction de subordination** ouvre une subordonnée et ne reprend aucun nom : « parce que ».',
      'Un **pronom relatif** reprend un nom : qui, que, dont, où, lequel…',
      'Une **locution conjonctive** compte plusieurs mots.',
    ],
    faits: faitsFonctions4e(
      'mots-programme',
      'conjonction',
      'conjonction-sens',
      'conjonction-temps',
      'conjonction-cause',
      'conjonction-but',
      'locution',
      'pronom-relatif',
      'formes-simples',
      'formes-composees',
      'hypothese-mots',
      'lequel-histoire',
    ),
    sens: SENS_FONCTIONS_4E.mots,
    generate: motsDraft,
  }),
];
