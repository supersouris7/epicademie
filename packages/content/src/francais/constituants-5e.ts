import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import {
  ANTECEDENTS,
  ATTRIBUTS,
  CIRCONSTANCES,
  CIRCONSTANCIEES,
  CLASSES_MOTS,
  COD,
  COI,
  COORDONNANTS,
  DELICATES,
  DETERMINANTS_PROCHES,
  DEUX_PRONOMS,
  DOUBLES,
  EMPLOIS_MOTS,
  FAMILLES,
  FONCTIONS,
  GROUPES,
  INSERES,
  LIAISONS,
  NATURES,
  PAIRES,
  PRONOMS,
  REPRISES_PRONOMS,
  SENS_CONSTITUANTS_5E,
  SEULS_PRONOMS,
  etendu,
  faitsConstituants5e,
  minimal,
  texteConstruction,
  type Circonstance,
  type ClasseMot,
  type Construction,
  type DetPro,
  type Famille,
  type Fonction,
} from './constituants-5e.donnees.ts';
import { aChoisir, aEcrire, completer, ecritures, notion, qcm, saisie, texte } from './grammaire-5e-outils.ts';
import { at, avecOuSansAccents, pickN } from './outils.ts';

/**
 * Chapitre « Les constituants de la phrase » (5e). Programme de français du cycle 4 (BO n° 10 de 2026), cinquième :
 * « Connaitre les différents constituants d’une phrase ».
 */

/** Bulle qui dit quoi faire avec la règle. */
const appliquer = (regle: string) => `Applique la règle : ${regle.charAt(0).toLowerCase()}${regle.slice(1)}`;

// ───────────────────────── 1. Sujet, COD, COI, attribut ─────────────────────────

const WHY_FONCTION: Readonly<Record<Fonction, string>> = {
  sujet: 'Le sujet commande l’accord du verbe et peut être remplacé par « il », « elle » ou « cela ».',
  COD: 'Le COD complète le verbe sans préposition.',
  COI: 'Le COI complète le verbe avec une préposition.',
  'attribut du sujet': 'L’attribut suit un verbe attributif, comme « être », et parle du sujet.',
};
const PREUVE_FONCTION: Readonly<Record<Fonction, string>> = {
  sujet: 'Cherche qui commande l’accord du verbe.',
  COD: 'Vérifie : le groupe complète le verbe sans préposition.',
  COI: 'Observe la préposition placée au début du complément.',
  'attribut du sujet': 'Repère le verbe attributif : le groupe parle du sujet.',
};
const METHODE_FONCTION = 'Repère d’abord le verbe conjugué.';

interface Cible {
  readonly c: Construction;
  readonly groupe: string;
  readonly fonction: Fonction;
}
const cibleDe = (rng: Rng, c: Construction): Cible =>
  rng.int(0, 2) === 0 ? { c, groupe: c.sujet, fonction: 'sujet' } : { c, groupe: c.groupe, fonction: c.fonction };

const NOM_FONCTION: Readonly<Record<Fonction, string>> = {
  sujet: 'le sujet',
  COD: 'le COD',
  COI: 'le COI',
  'attribut du sujet': 'l’attribut du sujet',
};

function fonctionsDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
    case 2: {
      const banque = level === 1 ? [...COD, ...ATTRIBUTS] : [...COD, ...COI, ...ATTRIBUTS];
      const fonctions = level === 1 ? FONCTIONS.filter((f) => f !== 'COI') : FONCTIONS;
      const x = cibleDe(rng, rng.pick(banque));
      return qcm(
        rng,
        x.fonction,
        fonctions.filter((f) => f !== x.fonction).map((f) => [f, WHY_FONCTION[f]] as const),
        {
          prompt: `Dans « ${texteConstruction(x.c)} », quelle est la fonction de « ${x.groupe} » ?`,
          hint: 'Essaie de déplacer, de supprimer ou de remplacer le groupe.',
          etapes: [METHODE_FONCTION, PREUVE_FONCTION[x.fonction]],
        },
      );
    }
    case 3: {
      const x = cibleDe(rng, rng.pick([...COD, ...COI, ...ATTRIBUTS]));
      const autre = x.groupe === x.c.sujet ? x.c.groupe : x.c.sujet;
      const sansPreposition = x.groupe.split(' ').slice(1).join(' ');
      return saisie(
        ecritures(x.groupe),
        [
          ...(x.fonction === 'COI'
            ? [[sansPreposition, 'Écris aussi la préposition : elle fait partie du COI.'] as const]
            : []),
          [autre, 'Ce groupe a une autre fonction dans la phrase.'],
          [x.c.verbe, 'C’est le verbe : cherche un groupe qui l’accompagne.'],
        ],
        {
          prompt: `Écris ${NOM_FONCTION[x.fonction]} de cette phrase.`,
          figure: texte([texteConstruction(x.c)]),
          hint: 'Écris le groupe en entier, avec sa préposition s’il en a une.',
          etapes: [METHODE_FONCTION, PREUVE_FONCTION[x.fonction]],
        },
      );
    }
    case 4: {
      const d = rng.pick(DELICATES);
      return saisie(
        ecritures(d.reponse),
        [
          [d.piege, 'La place dans la phrase trompe : interroge le verbe.'],
          [d.verbe, 'C’est le verbe : cherche le mot ou le groupe demandé.'],
        ],
        {
          prompt: `Écris le ${d.fonction} du verbe « ${d.verbe} ».`,
          figure: texte([d.texte]),
          hint: 'Le sujet peut suivre le verbe ; un pronom complément peut le précéder.',
          etapes: ['Pose la question au verbe, sans te fier à la place des mots.', PREUVE_FONCTION[d.fonction]],
        },
      );
    }
    default: {
      const objet = rng.pick(COD.filter((c) => c.pronom !== undefined));
      const direct = rng.pick(COD.filter((c) => c !== objet));
      const lignes = rng.shuffle([direct, rng.pick(COI), rng.pick(ATTRIBUTS)]);
      return completer(
        [
          ...lignes.map((c, i) => aChoisir(`Ligne ${i + 1}, « ${c.groupe} » :`, FONCTIONS, c.fonction)),
          aEcrire(`Pronom qui remplace « ${objet.groupe} » à la ligne 4 :`, objet.pronom ?? ''),
        ],
        {
          prompt: 'Lis le texte. Choisis la fonction des groupes cités, puis écris le pronom demandé.',
          figure: texte([...lignes, objet].map(texteConstruction)),
          hint: 'Pour le pronom, regarde le genre et le nombre du nom à remplacer.',
          etapes: [METHODE_FONCTION, 'Remplace le COD de la dernière ligne par un pronom placé avant le verbe.'],
        },
      );
    }
  }
}

// ───────────────────────── 2. Compléments circonstanciels ─────────────────────────

const QUESTION_CC: Readonly<Record<Circonstance, string>> = {
  lieu: 'Demande-toi où se passe l’action.',
  temps: 'Demande-toi quand se passe l’action.',
  cause: 'Demande-toi pourquoi l’action se produit.',
  manière: 'Demande-toi comment l’action se fait.',
};
const REPOND: Readonly<Record<Circonstance, string>> = {
  lieu: 'Un complément de lieu répondrait à la question « où ? ».',
  temps: 'Un complément de temps répondrait à la question « quand ? ».',
  cause: 'Un complément de cause répondrait à la question « pourquoi ? ».',
  manière: 'Un complément de manière répondrait à la question « comment ? ».',
};
const METHODE_CC = 'Enlève le groupe : la phrase reste correcte.';

function circonstanciensDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick(CIRCONSTANCIEES);
      const c = rng.pick(p.complements);
      const autres = CIRCONSTANCES.filter((t) => t !== c.type);
      return qcm(
        rng,
        `complément de ${c.type}`,
        pickN(rng, autres, 2).map((t) => [`complément de ${t}`, REPOND[t]] as const),
        {
          prompt: `Dans « ${p.texte} », quel complément est « ${c.groupe} » ?`,
          hint: 'Pose une question sur l’action avec ce groupe pour réponse.',
          etapes: [METHODE_CC, QUESTION_CC[c.type]],
        },
      );
    }
    case 2: {
      const type = rng.pick(CIRCONSTANCES);
      const tous = CIRCONSTANCIEES.flatMap((p) => p.complements);
      const bon = rng.pick(tous.filter((c) => c.type === type));
      const faux = CIRCONSTANCES.filter((t) => t !== type).map((t) => rng.pick(tous.filter((c) => c.type === t)));
      return qcm(
        rng,
        bon.groupe,
        faux.map(
          (c) => [c.groupe, `Ce groupe répond à une autre question : c’est un complément de ${c.type}.`] as const,
        ),
        {
          prompt: `Quel groupe peut être un complément circonstanciel de ${type} ?`,
          hint: 'Place chaque groupe dans une courte phrase, puis pose la question.',
          etapes: ['Pose la même question à chaque groupe.', QUESTION_CC[type]],
        },
      );
    }
    case 3: {
      const p = rng.pick(CIRCONSTANCIEES);
      const [c, autre] = rng.shuffle(p.complements);
      if (!c || !autre) throw new Error('phrase sans complément');
      return saisie(
        ecritures(c.groupe),
        [
          [
            autre.groupe,
            `Ce groupe indique ${autre.type === 'cause' ? 'la cause' : `le complément de ${autre.type}`}.`,
          ],
          [p.texte, 'Écris seulement le groupe demandé, pas toute la phrase.'],
        ],
        {
          prompt: `Écris le complément circonstanciel de ${c.type} de cette phrase.`,
          figure: texte([p.texte]),
          hint: 'Un complément circonstanciel peut se déplacer ou disparaître.',
          etapes: [QUESTION_CC[c.type], METHODE_CC],
        },
      );
    }
    case 4: {
      const p = rng.pick(CIRCONSTANCIEES);
      return completer(
        p.complements.map((c) => aEcrire(`Complément de ${c.type} :`, c.groupe)),
        {
          prompt: 'Écris les deux compléments circonstanciels de cette phrase, selon leur sens.',
          figure: texte([p.texte]),
          hint: 'Un mot seul ou une proposition entière peuvent être compléments.',
          etapes: ['Cherche les groupes que tu peux enlever sans casser la phrase.', 'Pose une question à chacun.'],
        },
      );
    }
    default: {
      const lignes = pickN(rng, CIRCONSTANCIEES, 3).map((p) => ({ p, c: rng.pick(p.complements) }));
      return completer(
        lignes.flatMap(({ c }, i) => [
          aChoisir(`Ligne ${i + 1}, « ${c.groupe} », sens :`, CIRCONSTANCES, c.type),
          aChoisir(`Ligne ${i + 1}, nature :`, NATURES, c.nature),
        ]),
        {
          prompt: 'Lis le texte. Pour chaque groupe cité, choisis son sens et sa nature.',
          figure: texte(lignes.map((x) => `${x.p.texte} À étudier : « ${x.c.groupe} ».`)),
          hint: 'La nature dépend du premier mot : préposition, nom, adverbe ou mot qui introduit un verbe.',
          etapes: ['Pose une question sur l’action pour trouver le sens.', 'Observe ensuite le premier mot du groupe.'],
        },
      );
    }
  }
}

// ───────────────────────── 3. Le groupe nominal ─────────────────────────

const METHODE_GN = 'Cherche le nom noyau, celui que les autres mots précisent.';

function groupeNominalDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const [a, b, c] = pickN(rng, GROUPES, 3);
      if (!a || !b || !c) throw new Error('banque vide');
      return qcm(
        rng,
        minimal(a),
        [b, c].map((g) => [etendu(g), 'Ce groupe contient des expansions : il est étendu.'] as const),
        {
          prompt: 'Quel groupe est un groupe nominal minimal ?',
          hint: 'Le groupe minimal est le plus court : rien ne précise le nom.',
          etapes: ['Compte les mots qui accompagnent le nom.', 'Garde le groupe réduit au déterminant et au nom.'],
        },
      );
    }
    case 2: {
      const g = rng.pick(GROUPES);
      return qcm(
        rng,
        g.nom,
        [
          [g.autre, 'Ce nom appartient au complément du nom.'],
          [g.adjectif, 'C’est un adjectif : il précise le nom.'],
          [g.det, 'C’est le déterminant : il introduit le nom.'],
        ],
        {
          prompt: `Quel est le nom noyau du groupe « ${etendu(g)} » ?`,
          hint: 'Enlève les mots un par un : le noyau doit rester.',
          etapes: [METHODE_GN, 'Vérifie que le déterminant et ce nom suffisent.'],
        },
      );
    }
    case 3: {
      const g = rng.pick(GROUPES);
      return saisie(
        ecritures(minimal(g)),
        [
          [g.autre, 'Ce nom appartient au complément du nom.'],
          [etendu(g), 'Tu as gardé les expansions : enlève-les.'],
          [g.nom, 'N’oublie pas le déterminant.'],
        ],
        {
          prompt: 'Écris le groupe nominal minimal contenu dans ce groupe étendu.',
          figure: texte([etendu(g)]),
          hint: 'Supprime tout ce qui peut disparaître sans perdre le groupe.',
          etapes: [METHODE_GN, 'Garde seulement le déterminant et le noyau.'],
        },
      );
    }
    case 4: {
      const g = rng.pick(GROUPES);
      return completer(
        [
          aEcrire('Nom noyau :', g.nom),
          aEcrire('Adjectif épithète :', g.adjectif),
          aEcrire('Complément du nom :', g.complement),
        ],
        {
          prompt: 'Analyse ce groupe nominal étendu : écris chaque élément demandé.',
          figure: texte([etendu(g)]),
          hint: 'Le complément du nom commence par une préposition.',
          etapes: [METHODE_GN, 'Sépare ensuite l’adjectif et le groupe introduit par une préposition.'],
        },
      );
    }
    default: {
      const x = rng.pick(INSERES);
      const g = x.groupe;
      const fonctions = ['épithète', 'complément du nom', 'sujet', 'COD'];
      return completer(
        [
          aEcrire('Groupe nominal minimal :', minimal(g)),
          aChoisir(`Fonction de « ${g.adjectif} » :`, fonctions, 'épithète'),
          aChoisir(`Fonction de « ${g.complement} » :`, fonctions, 'complément du nom'),
          aChoisir('Fonction du groupe nominal entier :', fonctions, x.fonction),
        ],
        {
          prompt: `Lis la phrase. Analyse le groupe nominal dont le noyau est « ${g.nom} ».`,
          figure: texte([x.texte]),
          hint: 'Regarde d’abord à l’intérieur du groupe, puis son lien avec le verbe.',
          etapes: [METHODE_GN, 'Cherche ensuite le lien entre le groupe entier et le verbe.'],
        },
      );
    }
  }
}

// ───────────────────────── 4. Prépositions, adverbes, mots subordonnants ─────────────────────────

const WHY_CLASSE: Readonly<Record<ClasseMot, string>> = {
  préposition: 'Une préposition introduit un groupe, comme un nom ou un pronom.',
  adverbe: 'Un adverbe est invariable et précise souvent un verbe.',
  'conjonction de subordination': 'Ce mot introduit une proposition subordonnée.',
  'conjonction de coordination': 'Ce mot relie deux éléments sur le même plan : mais, ou, et, or, ni, car.',
};
const METHODE_MOT = 'Regarde ce qui suit le mot dans la phrase.';

interface MotVu {
  readonly texte: string;
  readonly mot: string;
  readonly classe: ClasseMot;
}
const MOTS_VUS: readonly MotVu[] = LIAISONS.flatMap((l): MotVu[] => [
  { texte: l.texte, mot: l.preposition, classe: 'préposition' },
  { texte: l.texte, mot: l.adverbe, classe: 'adverbe' },
  { texte: l.texte, mot: l.subordonnant, classe: 'conjonction de subordination' },
]);
const COORD_VUS: readonly MotVu[] = COORDONNANTS.map((c) => ({ ...c, classe: 'conjonction de coordination' }));

const NOMS_MOTS = {
  preposition: ['la préposition', 'préposition'],
  adverbe: ['l’adverbe', 'adverbe'],
  subordonnant: ['la conjonction de subordination', 'conjonction de subordination'],
} as const;
const CLES = Object.keys(NOMS_MOTS) as (keyof typeof NOMS_MOTS)[];
const sansAccentsOk = (mot: string) => avecOuSansAccents(mot).filter((m) => mot !== 'à' || m === 'à');

function motsDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
    case 2: {
      const classes = level === 1 ? CLASSES_MOTS.slice(0, 3) : CLASSES_MOTS;
      const classe = rng.pick(classes);
      const x = rng.pick([...MOTS_VUS, ...COORD_VUS].filter((m) => m.classe === classe));
      return qcm(
        rng,
        classe,
        classes.filter((c) => c !== classe).map((c) => [c, WHY_CLASSE[c]] as const),
        {
          prompt: `Dans « ${x.texte} », quelle est la classe de « ${x.mot} » ?`,
          hint: 'Observe si le mot introduit un nom, un verbe conjugué ou précise une action.',
          etapes: [METHODE_MOT, appliquer(WHY_CLASSE[classe])],
        },
      );
    }
    case 3: {
      const l = rng.pick(LIAISONS);
      const cle = rng.pick(CLES);
      const [nom] = NOMS_MOTS[cle];
      return saisie(
        sansAccentsOk(l[cle]),
        CLES.filter((c) => c !== cle).map((c) => [l[c], `Ce mot est ${NOMS_MOTS[c][0]}.`] as const),
        {
          prompt: `Écris ${nom} de cette phrase.`,
          figure: texte([l.texte]),
          hint: 'La phrase contient un seul mot de cette classe.',
          etapes: [
            METHODE_MOT,
            `Cherche le mot qui joue le rôle ${cle === 'adverbe' ? 'd’un adverbe' : `de ${NOMS_MOTS[cle][1]}`}.`,
          ],
        },
      );
    }
    case 4: {
      const l = rng.pick(LIAISONS);
      return completer(
        CLES.map((c) => ({
          libelle: `${NOMS_MOTS[c][1].replace(/^./, (x) => x.toUpperCase())} :`,
          blank: { mode: 'text' as const, accepted: sansAccentsOk(l[c]) },
        })),
        {
          prompt: 'Écris la préposition, l’adverbe et la conjonction de subordination de cette phrase.',
          figure: texte([l.texte]),
          hint: 'La phrase contient un seul mot de chaque classe.',
          etapes: [
            'Cherche le mot qui introduit un groupe nominal ou un pronom.',
            'Cherche le mot qui précise le verbe, puis celui qui ouvre la subordonnée.',
          ],
        },
      );
    }
    default: {
      const phrases = pickN(rng, LIAISONS, 3);
      const coord = rng.pick(COORD_VUS);
      const vus: MotVu[] = phrases.map((l, i) => {
        const cle = rng.pick(i === 0 ? (['preposition', 'adverbe'] as const) : CLES);
        const classe = NOMS_MOTS[cle][1] as ClasseMot;
        return { texte: l.texte, mot: l[cle], classe };
      });
      const lignes = [...vus, coord];
      const premiere = at(phrases, 0);
      return completer(
        [
          ...lignes.map((x, i) => aChoisir(`Ligne ${i + 1}, « ${x.mot} » :`, CLASSES_MOTS, x.classe)),
          aEcrire('Conjonction de subordination de la ligne 1 :', premiere.subordonnant),
        ],
        {
          prompt:
            'Lis le texte. Choisis la classe des mots cités, puis écris la conjonction de subordination de la ligne 1.',
          figure: texte(lignes.map((x) => `${x.texte} À étudier : « ${x.mot} ».`)),
          hint: 'Distingue les mots qui relient sur le même plan de ceux qui subordonnent.',
          etapes: [METHODE_MOT, 'Cherche à la ligne 1 le mot qui ouvre la proposition subordonnée.'],
        },
      );
    }
  }
}

// ───────────────────────── 5. Déterminant ou pronom ─────────────────────────

const WHY_DETPRO: Readonly<Record<DetPro, string>> = {
  déterminant: 'Un déterminant se place devant un nom et l’introduit.',
  pronom: 'Un pronom tient la place d’un groupe nominal.',
  préposition: 'Une préposition introduit un groupe et ne tient la place d’aucun nom.',
};
const METHODE_DET = 'Regarde le mot qui suit : est-ce un nom ou un verbe ?';
const ECRITURES_DETPRO = {
  déterminant: ['déterminant', 'un déterminant', 'determinant', 'un determinant'],
  pronom: ['pronom', 'un pronom'],
} as const;

function detProDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const x = rng.pick(EMPLOIS_MOTS);
      return qcm(
        rng,
        x.classe,
        (['déterminant', 'pronom', 'préposition'] as const)
          .filter((c) => c !== x.classe)
          .map((c) => [c, WHY_DETPRO[c]] as const),
        {
          prompt: `Dans « ${x.texte} », quelle est la classe de « ${x.mot} » ?`,
          hint: 'Demande-toi si le mot annonce un nom ou le remplace.',
          etapes: [METHODE_DET, appliquer(WHY_DETPRO[x.classe])],
        },
      );
    }
    case 2: {
      const d = rng.pick(DOUBLES);
      const bon = rng.pick(d.pronom);
      return qcm(
        rng,
        bon,
        pickN(rng, d.determinant, 3).map(
          (p) => [p, `Ici, « ${d.mot} » introduit un nom : c’est un déterminant.`] as const,
        ),
        {
          prompt: `Dans quelle phrase le mot « ${d.mot} » est-il un pronom ?`,
          hint: 'Dans trois phrases, un nom suit le mot.',
          etapes: [METHODE_DET, 'Retiens la phrase où le mot précède un verbe et remplace un groupe.'],
        },
      );
    }
    case 3: {
      const p = rng.pick(PAIRES);
      return completer(
        [p.premier, p.second].map(([mot, suivant, classe]) =>
          aEcrire(`« ${mot} » devant « ${suivant} » est un`, ...ECRITURES_DETPRO[classe]),
        ),
        {
          prompt: `Écris la classe de chaque mot cité : « ${p.texte} »`,
          hint: 'Deux classes sont possibles : le mot annonce un nom, ou il le remplace.',
          etapes: [METHODE_DET, 'Remplace le groupe par un nom pour vérifier ta réponse.'],
        },
      );
    }
    case 4: {
      const s = rng.pick(SEULS_PRONOMS);
      return saisie(ecritures(s.pronom), [[s.determinant, 'Ce mot introduit un nom : c’est un déterminant.']], {
        prompt: 'Cette phrase contient un seul pronom. Écris-le.',
        figure: texte([s.texte]),
        hint: 'Un pronom n’introduit pas de nom : il tient la place d’un groupe.',
        etapes: [METHODE_DET, 'Écarte les mots placés devant un nom, puis garde celui qui reste.'],
      });
    }
    default: {
      const det = rng.pick(EMPLOIS_MOTS.filter((x) => x.classe === 'déterminant'));
      const pro = rng.pick(EMPLOIS_MOTS.filter((x) => x.classe === 'pronom'));
      const autres = pickN(
        rng,
        EMPLOIS_MOTS.filter((x) => x !== det && x !== pro),
        2,
      );
      const lignes = rng.shuffle([det, pro, ...autres]);
      const n = lignes.indexOf(det) + 1;
      return completer(
        [
          ...lignes.map((x, i) =>
            aChoisir(`Ligne ${i + 1}, « ${x.mot} » :`, ['déterminant', 'pronom', 'préposition'], x.classe),
          ),
          aEcrire(`À la ligne ${n}, « ${det.mot} » introduit le nom`, det.suivant),
        ],
        {
          prompt: `Lis le texte. Choisis la classe des mots cités, puis écris le nom introduit à la ligne ${n}.`,
          figure: texte(lignes.map((x) => x.texte)),
          hint: 'Un même mot peut changer de classe selon ce qui le suit.',
          etapes: [METHODE_DET, `Cherche à la ligne ${n} le nom que le déterminant accompagne.`],
        },
      );
    }
  }
}

// ───────────────────────── 6. Les pronoms ─────────────────────────

const WHY_FAMILLE: Readonly<Record<Famille, string>> = {
  personnel: 'Un pronom personnel désigne une personne grammaticale, comme « je » ou « elle ».',
  démonstratif: 'Un pronom démonstratif montre ou reprend, comme « celui » ou « cela ».',
  indéfini: 'Un pronom indéfini désigne sans identifier, comme « personne » ou « plusieurs ».',
};
const METHODE_PRONOM = 'Cherche les mots qui tiennent la place d’un groupe nominal.';
const familleAccent = (f: Famille) => `pronom ${f}`;

function pronomsDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick(PRONOMS);
      return qcm(
        rng,
        familleAccent(p.famille),
        FAMILLES.filter((f) => f !== p.famille).map((f) => [familleAccent(f), WHY_FAMILLE[f]] as const),
        {
          prompt: `Dans « ${p.texte} », quelle sorte de pronom est « ${p.pronom} » ?`,
          hint: 'Demande-toi si le mot désigne une personne, montre, ou reste vague.',
          etapes: [METHODE_PRONOM, appliquer(WHY_FAMILLE[p.famille])],
        },
      );
    }
    case 2: {
      const famille = rng.pick(FAMILLES);
      const bon = rng.pick(PRONOMS.filter((p) => p.famille === famille)).pronom.toLowerCase();
      const autres = FAMILLES.filter((f) => f !== famille).map((f) => {
        const p = rng.pick(PRONOMS.filter((x) => x.famille === f)).pronom.toLowerCase();
        return [p, WHY_FAMILLE[f]] as const;
      });
      const det = rng.pick(DETERMINANTS_PROCHES);
      return qcm(rng, bon, [...autres, [det, 'Ce mot introduit un nom : c’est un déterminant.']], {
        prompt: `Quel mot est un pronom ${famille} ?`,
        hint: 'Écarte d’abord le mot qui doit être suivi d’un nom.',
        etapes: ['Essaie chaque mot seul devant un verbe.', appliquer(WHY_FAMILLE[famille])],
      });
    }
    case 3: {
      const p = rng.pick(DEUX_PRONOMS);
      const familles = FAMILLES.filter((f) => p.pronoms[f] !== undefined);
      const famille = rng.pick(familles);
      const reponse = p.pronoms[famille] ?? '';
      const autre = familles.find((f) => f !== famille) ?? famille;
      return saisie(ecritures(reponse), [[p.pronoms[autre] ?? '', WHY_FAMILLE[autre]]], {
        prompt: `Écris le pronom ${famille} de cette phrase.`,
        figure: texte([p.texte]),
        hint: 'La phrase contient deux pronoms de familles différentes.',
        etapes: [METHODE_PRONOM, appliquer(WHY_FAMILLE[famille])],
      });
    }
    case 4: {
      const r = rng.pick(REPRISES_PRONOMS);
      return saisie(
        [r.pronom],
        r.faux.map((f) => [f, 'Ce pronom n’a pas le même genre ou le même nombre que le groupe.'] as const),
        {
          prompt: `Écris le pronom ${r.famille} qui évite de répéter « ${r.remplace} ».`,
          figure: texte([r.texte]),
          hint: 'Cherche le genre et le nombre du groupe à remplacer.',
          etapes: [
            `Trouve le genre et le nombre du groupe « ${r.remplace} ».`,
            'Choisis la forme qui leur correspond.',
          ],
        },
      );
    }
    default: {
      const cible = rng.pick(ANTECEDENTS.filter((a) => a.famille === 'personnel'));
      const lignes = rng.shuffle([
        cible,
        rng.pick(ANTECEDENTS.filter((a) => a.famille === 'démonstratif')),
        rng.pick(ANTECEDENTS.filter((a) => a.famille === 'indéfini')),
      ]);
      const n = lignes.indexOf(cible) + 1;
      const noyau = cible.antecedent.split(' ').at(-1) ?? '';
      return completer(
        [
          ...lignes.map((a, i) => aChoisir(`Ligne ${i + 1}, « ${a.pronom} » : pronom`, FAMILLES, a.famille)),
          aEcrire(`À la ligne ${n}, « ${cible.pronom} » reprend le groupe`, cible.antecedent, noyau),
        ],
        {
          prompt: `Lis le texte. Choisis la famille de chaque pronom cité, puis écris le groupe repris à la ligne ${n}.`,
          figure: texte(lignes.map((a) => a.texte)),
          hint: 'Le groupe repris se trouve dans la première phrase de la ligne.',
          etapes: [METHODE_PRONOM, `Relis la première phrase de la ligne ${n} pour trouver le groupe repris.`],
        },
      );
    }
  }
}

// ───────────────────────── Notions du chapitre ─────────────────────────

export const F5_CONSTITUANTS: readonly Skill[] = [
  notion({
    id: 'f5-fonctions-sujet-objet-attribut',
    title: 'Sujet, COD, COI et attribut',
    memo: [
      'Le **sujet** commande l’accord du verbe.',
      'Le **COD** suit le verbe sans préposition ; le **COI** en emploie une.',
      'L’**attribut du sujet** suit un **verbe attributif** comme être ou sembler.',
    ],
    faits: faitsConstituants5e(
      'fonctions-programme',
      'groupes-programme',
      'sujet-accord',
      'sujet-pronom',
      'cod',
      'coi',
      'pronominalisation',
      'attribut',
      'verbe-etre',
      'ordre-des-mots',
    ),
    sens: SENS_CONSTITUANTS_5E.fonctions,
    generate: fonctionsDraft,
  }),
  notion({
    id: 'f5-complements-circonstanciels',
    title: 'Compléments de lieu, temps, cause et manière',
    memo: [
      'Un **complément circonstanciel** précise le lieu, le temps, la cause ou la manière.',
      'Souvent, on peut le déplacer ou l’enlever.',
    ],
    faits: faitsConstituants5e(
      'fonctions-programme',
      'cc-sens',
      'cc-facultatif',
      'cc-natures',
      'cc-maniere',
      'groupes-programme',
    ),
    sens: SENS_CONSTITUANTS_5E.circonstanciels,
    generate: circonstanciensDraft,
  }),
  notion({
    id: 'f5-groupe-nominal',
    title: 'Groupe nominal minimal et étendu',
    memo: [
      'Le **groupe nominal** minimal réunit un **déterminant** et un **nom noyau**.',
      'Une **expansion** le précise : adjectif épithète ou **complément du nom**.',
    ],
    faits: faitsConstituants5e('gn-programme', 'gn-noyau', 'gn-formule', 'epithete', 'complement-nom', 'genres-latin'),
    sens: SENS_CONSTITUANTS_5E.groupeNominal,
    generate: groupeNominalDraft,
  }),
  notion({
    id: 'f5-prepositions-adverbes-subordonnants',
    title: 'Prépositions, adverbes et mots subordonnants',
    memo: [
      'Une **préposition** introduit un groupe ; un **adverbe** précise souvent un verbe.',
      'Une **conjonction de subordination** introduit une proposition qui dépend d’une autre.',
    ],
    faits: faitsConstituants5e(
      'mots-programme',
      'preposition',
      'adverbe',
      'subordination',
      'subordination-temps',
      'subordination-cause',
      'coordination',
      'prepositions-histoire',
    ),
    sens: SENS_CONSTITUANTS_5E.mots,
    generate: motsDraft,
  }),
  notion({
    id: 'f5-determinant-pronom',
    title: 'Déterminant ou pronom',
    memo: [
      'Un **déterminant** annonce un nom.',
      'Un **pronom** tient la place d’un groupe nominal.',
      'Compare : « leur ballon » et « tu leur parles ».',
    ],
    faits: faitsConstituants5e('det-programme', 'determinant', 'pronom', 'leur', 'possessif', 'indefinis-histoire'),
    sens: SENS_CONSTITUANTS_5E.determinants,
    generate: detProDraft,
  }),
  notion({
    id: 'f5-pronoms',
    title: 'Pronoms personnels, démonstratifs et indéfinis',
    memo: [
      'Un **pronom personnel** désigne une personne grammaticale, comme « tu ».',
      'Un **pronom démonstratif** montre ou reprend, comme « celle ».',
      'Un **pronom indéfini** désigne sans identifier, comme « chacun ».',
    ],
    faits: faitsConstituants5e(
      'pronoms-programme',
      'pronom',
      'personnels',
      'personnels-cod',
      'demonstratifs',
      'indefinis',
      'on-histoire',
    ),
    sens: SENS_CONSTITUANTS_5E.pronoms,
    generate: pronomsDraft,
  }),
];
