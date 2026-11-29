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
  SUIVIS,
  etendu,
  faitsConstituants5e,
  minimal,
  texteConstruction,
  type Circonstance,
  type ClasseMot,
  type Complement,
  type Construction,
  type DetPro,
  type Famille,
  type Fonction,
  type Liaisons,
  type GroupeNominal,
  type Insere,
  type Pronom,
} from './constituants-5e.donnees.ts';
import {
  aChoisir,
  aEcrire,
  bullesLignes,
  completer,
  ecritures,
  notion,
  qcm,
  saisie,
  texte,
} from './grammaire-5e-outils.ts';
import { at, avecOuSansAccents, pickN } from './outils.ts';

/**
 * Chapitre « Les constituants de la phrase » (5e). Programme de français du cycle 4 (BO n° 10 de 2026), cinquième :
 * « Connaitre les différents constituants d’une phrase ».
 */

/** Bulle qui dit quoi faire avec la règle. */
const appliquer = (regle: string) => `Applique la règle : ${regle.charAt(0).toLowerCase()}${regle.slice(1)}`;
const minuscule = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

// ───────────────────────── 1. Sujet, COD, COI, attribut ─────────────────────────

const WHY_FONCTION: Readonly<Record<Fonction, string>> = {
  sujet: 'Le sujet commande l’accord du verbe et peut être remplacé par « il », « elle » ou « cela ».',
  COD: 'Le COD complète le verbe sans préposition.',
  COI: 'Le COI complète le verbe avec une préposition.',
  'attribut du sujet': 'L’attribut suit un verbe attributif, comme « être », et parle du sujet.',
};
interface Cible {
  readonly c: Construction;
  readonly groupe: string;
  readonly fonction: Fonction;
}
const cibleDe = (rng: Rng, c: Construction): Cible =>
  rng.int(0, 2) === 0 ? { c, groupe: c.sujet, fonction: 'sujet' } : { c, groupe: c.groupe, fonction: c.fonction };

/** La manipulation qui prouve la fonction, montrée sur les mots de la phrase. */
function manipulation({ c, groupe, fonction }: Cible): [string, string] {
  const repere = `Repère le verbe conjugué : « ${c.verbe} ».`;
  switch (fonction) {
    case 'sujet':
      return [
        c.il === groupe
          ? `${repere} Cherche qui commande son accord : « ${groupe} ».`
          : `Remplace « ${groupe} » par « ${minuscule(c.il)} » : « ${c.il} ${c.verbe} ${c.groupe} ».`,
        `Vérifie : « ${groupe} » commande l’accord de « ${c.verbe} ».`,
      ];
    case 'COD': {
      const pronom = COD.find((x) => x === c)?.pronom;
      return [
        repere,
        pronom
          ? `Remplace « ${groupe} » par « ${pronom} » : « ${c.sujet} ${pronom} ${c.verbe} », sans préposition.`
          : `Pose « ${c.verbe} quoi » : « ${groupe} » répond, sans préposition.`,
      ];
    }
    case 'COI':
      return [
        `Pose « ${c.verbe} ${c.question ?? ''} » : « ${groupe} » répond.`,
        ['à', 'de'].includes(c.preposition ?? '')
          ? `Repère la préposition « ${c.preposition ?? ''} » : le verbe en a besoin.`
          : `Repère la préposition cachée dans « ${c.preposition ?? ''} » : le verbe en a besoin.`,
      ];
    default:
      return [
        `Repère le verbe attributif : « ${c.verbe} » relie deux éléments.`,
        `Vérifie : « ${groupe} » parle de « ${minuscule(c.sujet)} », le sujet.`,
      ];
  }
}

/** La même preuve en quelques mots, pour une ligne d’un texte. */
function raisonFonction({ c, groupe, fonction }: Cible): string {
  switch (fonction) {
    case 'sujet':
      return `« ${groupe} » commande l’accord de « ${c.verbe} »`;
    case 'COD':
      return `« ${groupe} » complète « ${c.verbe} » sans préposition`;
    case 'COI':
      return `« ${c.verbe} ${c.question ?? ''} » : la réponse contient une préposition`;
    default:
      return `après « ${c.verbe} », « ${groupe} » parle du sujet`;
  }
}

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
          etapes: manipulation(x),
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
          etapes: manipulation(x),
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
          etapes: d.etapes,
        },
      );
    }
    default: {
      // Fonctions tirées librement (sujet compris, répétitions possibles) et un cas délicat.
      const delicat = rng.pick(DELICATES);
      const ordinaires = pickN(rng, [...COD, ...COI, ...ATTRIBUTS], 3).map((c) => {
        const x = cibleDe(rng, c);
        return { texte: texteConstruction(c), groupe: x.groupe, fonction: x.fonction, raison: raisonFonction(x) };
      });
      const lignes = rng.shuffle([
        ...ordinaires,
        { texte: delicat.texte, groupe: delicat.reponse, fonction: delicat.fonction, raison: delicat.raison },
      ]);
      return completer(
        lignes.map((l, i) => aChoisir(`Ligne ${i + 1}, « ${l.groupe} » :`, FONCTIONS, l.fonction)),
        {
          prompt: 'Lis le texte. Choisis la fonction du groupe cité à chaque ligne.',
          figure: texte(lignes.map((l) => l.texte)),
          hint: 'Une même fonction peut revenir. La place d’un mot peut tromper.',
          etapes: bullesLignes(
            lignes.map((l) => l.raison),
            2,
          ),
        },
      );
    }
  }
}

// ───────────────────────── 2. Compléments circonstanciels ─────────────────────────

const REPOND: Readonly<Record<Circonstance, string>> = {
  lieu: 'Un complément de lieu répondrait à la question « où ? ».',
  temps: 'Un complément de temps répondrait à la question « quand ? ».',
  cause: 'Un complément de cause répondrait à la question « pourquoi ? ».',
  manière: 'Un complément de manière répondrait à la question « comment ? ».',
};
const poser = (c: Complement) => `Pose la question « ${c.question} » : « ${c.groupe} » répond.`;
const enlever = (c: Complement) => `Enlève « ${c.groupe} » : la phrase reste correcte.`;
const MOT_QUESTION: Readonly<Record<Circonstance, string>> = {
  lieu: 'où',
  temps: 'quand',
  cause: 'pourquoi',
  manière: 'comment',
};
/** Prépositions qui ne se lisent pas telles quelles dans le premier mot du groupe. */
const PREPOSITIONS_CACHEES: Readonly<Record<string, string>> = {
  au: '« à » (cachée dans « au »)',
  près: '« près de » (dans « près du »)',
};
/** Ce que le premier mot du groupe dit de sa nature. */
function indiceNature({ groupe, nature }: Complement): string {
  const premier = groupe.split(' ')[0] ?? groupe;
  switch (nature) {
    case 'groupe nominal':
      return `« ${premier} » est un déterminant devant un nom`;
    case 'groupe prépositionnel': {
      const mot = /^à cause de /i.test(groupe) ? groupe.slice(0, 10) : premier;
      return `la préposition ${PREPOSITIONS_CACHEES[mot] ?? `« ${mot} »`} ouvre le groupe`;
    }
    case 'adverbe':
      return 'un seul mot, invariable';
    default:
      return `« ${groupe.startsWith('parce que') ? 'parce que' : premier} » introduit un verbe conjugué`;
  }
}
/** Le groupe, avec la virgule qui le suit dans la phrase s’il y en a une. */
const avecVirgule = (phrase: string, groupe: string) =>
  ecritures(groupe, ...(phrase.includes(`${groupe},`) ? [`${groupe},`] : []));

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
          etapes: [enlever(c), poser(c)],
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
          etapes: [
            `Pose « ${MOT_QUESTION[type]} » à chaque groupe : seul « ${bon.groupe} » répond.`,
            `Compare les autres : ${faux.map((c) => `« ${c.groupe} » répond à « ${MOT_QUESTION[c.type]} »`).join(' ; ')}.`,
          ],
        },
      );
    }
    case 3: {
      const p = rng.pick(CIRCONSTANCIEES);
      const [c, autre] = rng.shuffle(p.complements);
      if (!c || !autre) throw new Error('phrase sans complément');
      return saisie(
        avecVirgule(p.texte, c.groupe),
        [
          [autre.groupe, `Ce groupe est le complément de ${autre.type}.`],
          [p.texte, 'Écris seulement le groupe demandé, pas toute la phrase.'],
        ],
        {
          prompt: `Écris le complément circonstanciel de ${c.type} de cette phrase.`,
          figure: texte([p.texte]),
          hint: 'Un complément circonstanciel peut se déplacer ou disparaître.',
          etapes: [poser(c), enlever(c)],
        },
      );
    }
    case 4: {
      const p = rng.pick(CIRCONSTANCIEES);
      return completer(
        p.complements.map((c) => ({
          libelle: `Complément de ${c.type} :`,
          blank: { mode: 'text' as const, accepted: avecVirgule(p.texte, c.groupe) },
        })),
        {
          prompt: 'Écris les deux compléments circonstanciels de cette phrase, selon leur sens.',
          figure: texte([p.texte]),
          hint: 'Un mot seul ou une proposition entière peuvent être compléments.',
          etapes: p.complements.map(poser),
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
          hint: 'Regarde le premier mot : déterminant, préposition, adverbe ou mot qui introduit un verbe.',
          etapes: bullesLignes(
            lignes.map(({ c }) => `il répond à « ${MOT_QUESTION[c.type]} » ; ${indiceNature(c)}`),
            1,
          ),
        },
      );
    }
  }
}

// ───────────────────────── 3. Le groupe nominal ─────────────────────────

const expansions = (g: GroupeNominal) => `Enlève l’adjectif « ${g.adjectif} » puis le complément « ${g.complement} ».`;
const preposition = (g: GroupeNominal) => g.complement.split(' ')[0] ?? '';
/** Le lien du groupe entier avec le verbe. */
const lienVerbe = ({ groupe, fonction, verbe, il }: Insere) =>
  fonction === 'sujet'
    ? `Remplace tout le groupe par « ${il ?? ''} » : ce groupe commande l’accord de « ${verbe} ».`
    : `Pose « ${verbe} quoi » : tout le groupe de « ${groupe.nom} » répond, sans préposition.`;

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
          etapes: [
            `Observe « ${minimal(a)} » : un déterminant et un nom, rien de plus.`,
            `Compare avec « ${etendu(b)} » : « ${b.adjectif} » et « ${b.complement} » s’ajoutent au nom.`,
          ],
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
          etapes: [
            expansions(g),
            `Vérifie : « ${g.nom} » donne son nom au groupe, « ${g.det} » ne fait que l’annoncer.`,
          ],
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
          etapes: [expansions(g), `Garde ce qui reste : le déterminant « ${g.det} » et son nom.`],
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
          etapes: [
            `Garde « ${g.det} » et « ${g.nom} » : « ${g.nom} » est le noyau.`,
            `Observe « ${g.adjectif} » : un adjectif relié au nom sans préposition.`,
            preposition(g) === 'du'
              ? `Repère « ${g.complement} » : la préposition « de » est cachée dans « du ».`
              : `Repère « ${g.complement} » : ce groupe commence par la préposition « ${preposition(g)} ».`,
          ],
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
          etapes: [
            expansions(g),
            `Compare : « ${g.adjectif} » s’attache sans préposition ; « ${g.complement} » commence par « ${preposition(g)} ».`,
            lienVerbe(x),
          ],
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

interface MotVu {
  readonly texte: string;
  readonly mot: string;
  readonly classe: ClasseMot;
  /** Ce que le mot fait dans la phrase. */
  readonly preuve: string;
}
const MOTS_VUS: readonly MotVu[] = LIAISONS.flatMap((l): MotVu[] => [
  {
    texte: l.texte,
    mot: l.preposition,
    classe: 'préposition',
    preuve: `« ${l.preposition} » introduit le groupe « ${l.groupe} »`,
  },
  { texte: l.texte, mot: l.adverbe, classe: 'adverbe', preuve: `« ${l.adverbe} » précise le verbe « ${l.verbe} »` },
  {
    texte: l.texte,
    mot: l.subordonnant,
    classe: 'conjonction de subordination',
    preuve: `« ${l.subordonnant} » ouvre la proposition « ${l.subordonnee} »`,
  },
]);
const COORD_VUS: readonly MotVu[] = COORDONNANTS.map((c) => ({ ...c, classe: 'conjonction de coordination' }));

const NOMS_MOTS = {
  preposition: ['la préposition', 'préposition'],
  adverbe: ['l’adverbe', 'adverbe'],
  subordonnant: ['la conjonction de subordination', 'conjonction de subordination'],
} as const;
const CLES = Object.keys(NOMS_MOTS) as (keyof typeof NOMS_MOTS)[];
const motVu = (l: Liaisons, cle: (typeof CLES)[number]): MotVu => {
  const x = MOTS_VUS.find((m) => m.texte === l.texte && m.mot === l[cle]);
  if (!x) throw new Error(`mot inconnu : ${l[cle]}`);
  return x;
};
const preuveDe = (l: Liaisons, cle: (typeof CLES)[number]) => motVu(l, cle).preuve;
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
          etapes: [`Observe : ${x.preuve}.`, appliquer(WHY_CLASSE[classe])],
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
            `Observe : ${preuveDe(l, cle)}.`,
            `Écarte les autres : ${CLES.filter((c) => c !== cle)
              .map((c) => preuveDe(l, c))
              .join(' ; ')}.`,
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
          etapes: CLES.map((c) => `Observe : ${preuveDe(l, c)}.`),
        },
      );
    }
    default: {
      const phrases = pickN(rng, LIAISONS, 3);
      const cible = at(phrases, 0);
      const vus: MotVu[] = phrases.map((l, i) => {
        // La ligne de la question écrite ne montre pas sa conjonction de subordination.
        const cle = rng.pick(i === 0 ? (['preposition', 'adverbe'] as const) : CLES);
        return motVu(l, cle);
      });
      const premier = at(vus, 0);
      const lignes = rng.shuffle([...vus, rng.pick(COORD_VUS)]);
      const n = lignes.indexOf(premier) + 1;
      return completer(
        [
          ...lignes.map((x, i) => aChoisir(`Ligne ${i + 1}, « ${x.mot} » :`, CLASSES_MOTS, x.classe)),
          aEcrire(`Conjonction de subordination de la ligne ${n} :`, cible.subordonnant),
        ],
        {
          prompt: `Lis le texte. Choisis la classe des mots cités, puis écris la conjonction de subordination de la ligne ${n}.`,
          figure: texte(lignes.map((x) => `${x.texte} À étudier : « ${x.mot} ».`)),
          hint: 'Distingue les mots qui relient sur le même plan de ceux qui subordonnent.',
          etapes: [
            ...bullesLignes(
              lignes.map((x) => x.preuve),
              2,
            ),
            `Cherche à la ligne ${n} ce qui est placé juste avant « ${cible.subordonnee} ».`,
          ],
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
const CHOIX_DETPRO = ['déterminant', 'pronom', 'préposition'] as const;
/** Mot placé juste après la première occurrence du mot visé. */
const suivantDe = (phrase: string, mot: string): string => {
  const mots = phrase.replace(/[.,:]/g, '').split(' ');
  return mots[mots.findIndex((m) => m.toLowerCase() === mot) + 1] ?? '';
};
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
          etapes: [`Regarde après « ${x.mot} » : tu lis « ${x.suivant} ».`, `Observe : ${x.preuve}.`],
        },
      );
    }
    case 2: {
      const d = rng.pick(DOUBLES);
      const bon = rng.pick(d.pronom);
      const faux = pickN(rng, d.determinant, 3);
      const noms = faux.map((p) => `« ${suivantDe(p, d.mot)} »`).join(', ');
      return qcm(
        rng,
        bon,
        faux.map((p) => [p, `Ici, « ${d.mot} » introduit un nom : c’est un déterminant.`] as const),
        {
          prompt: `Dans quelle phrase le mot « ${d.mot} » est-il un pronom ?`,
          hint: 'Dans trois phrases, un nom suit le mot.',
          etapes: [
            `Écarte les phrases où « ${d.mot} » annonce un nom : ${noms}.`,
            `Regarde la phrase restante : « ${suivantDe(bon, d.mot)} » est un verbe, « ${d.mot} » remplace un groupe.`,
          ],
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
          prompt: `Écris « déterminant » ou « pronom » pour chaque mot cité : « ${p.texte} »`,
          hint: 'Deux classes sont possibles : le mot annonce un nom, ou il le remplace.',
          etapes: p.preuves,
        },
      );
    }
    case 4: {
      const s = rng.pick(SEULS_PRONOMS);
      return saisie(ecritures(s.pronom), [[s.determinant, 'Ce mot introduit un nom : c’est un déterminant.']], {
        prompt: 'Cette phrase contient un seul pronom. Écris-le.',
        figure: texte([s.texte]),
        hint: 'Un pronom n’introduit pas de nom : il tient la place d’un groupe.',
        etapes: s.etapes,
      });
    }
    default: {
      const t = rng.pick(SUIVIS);
      const cibles = t.cibles;
      const r = t.reprise;
      return completer(
        [
          ...cibles.map((x) =>
            aChoisir(`Ligne ${x.ligne}, « ${x.mot} » devant « ${x.suivant} » :`, CHOIX_DETPRO, x.classe),
          ),
          aEcrire(
            `Nom remplacé par « ${r.mot} » devant « ${r.suivant} » (ligne ${r.ligne}) :`,
            r.nom,
            ...(r.nom.endsWith('s') ? ['les', 'des', 'plusieurs'] : ['le', 'la']).map((d) => `${d} ${r.nom}`),
          ),
        ],
        {
          prompt: 'Lis le texte. Choisis la classe de chaque mot cité, puis écris le nom que le pronom remplace.',
          figure: texte(t.lignes),
          hint: 'Un même mot peut changer de classe selon ce qui le suit.',
          etapes: [
            ...[0, 2].map(
              (i, b) =>
                `${b === 0 ? 'Observe' : 'Compare'} : ${cibles
                  .slice(i, i + 2)
                  .map((x) => x.preuve)
                  .join(' ; ')}.`,
            ),
            `Cherche avant « ${r.suivant} » le nom que « ${r.mot} » évite de répéter.`,
          ],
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
const FAIT_FAMILLE: Readonly<Record<Famille, string>> = {
  personnel: 'indique une personne grammaticale',
  démonstratif: 'montre en reprenant un nom',
  indéfini: 'ne dit pas précisément qui',
};
const raisonPronom = (p: Pick<Pronom, 'pronom' | 'famille'>) => `« ${p.pronom} » ${FAIT_FAMILLE[p.famille]}`;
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
          etapes: [`Observe : ${raisonPronom(p)}.`, appliquer(WHY_FAMILLE[p.famille])],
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
        etapes: [`Observe : ${raisonPronom({ pronom: bon, famille })}.`, appliquer(WHY_FAMILLE[famille])],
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
        etapes: [`Observe : ${raisonPronom({ pronom: reponse, famille })}.`, appliquer(WHY_FAMILLE[famille])],
      });
    }
    case 4: {
      const r = rng.pick(REPRISES_PRONOMS);
      return saisie(
        [r.pronom],
        r.faux.map((f) => [f, r.pourquoiFaux] as const),
        {
          prompt: `Écris le pronom ${r.famille} qui évite de répéter « ${r.remplace} ».`,
          figure: texte([r.texte]),
          hint: 'Cherche le genre, le nombre et la façon dont le groupe complète le verbe.',
          etapes: r.etapes,
        },
      );
    }
    default: {
      // Familles tirées librement, avec une reprise moins évidente à retrouver.
      const cible = rng.pick(ANTECEDENTS.filter((a) => a.delicat));
      const lignes = rng.shuffle([
        cible,
        ...pickN(
          rng,
          ANTECEDENTS.filter((a) => a !== cible),
          3,
        ),
      ]);
      const n = lignes.indexOf(cible) + 1;
      const noyau = cible.antecedent.split(' ').at(-1) ?? '';
      return completer(
        [
          ...lignes.map((a, i) => aChoisir(`Ligne ${i + 1}, « ${a.pronom} » : pronom`, FAMILLES, a.famille)),
          aEcrire(
            `À la ligne ${n}, « ${cible.pronom} » reprend le groupe`,
            cible.antecedent,
            noyau,
            ...(cible.antecedent.startsWith('des ') ? [`les ${noyau}`] : []),
          ),
        ],
        {
          prompt: `Lis le texte. Choisis la famille de chaque pronom cité, puis écris le groupe repris à la ligne ${n}.`,
          figure: texte(lignes.map((a) => a.texte)),
          hint: 'Une même famille peut revenir. Le groupe repris se trouve dans la première phrase de la ligne.',
          etapes: [
            ...bullesLignes(lignes.map(raisonPronom), 2),
            `Relis la ligne ${n} : cherche le groupe de même nombre que « ${cible.pronom} » remplace.`,
          ],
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
      'Le **COD** n’a pas de préposition ; le **COI** en demande une, parfois cachée : « il lui parle ».',
      'L’**attribut du sujet** suit un **verbe attributif** comme être ou sembler.',
    ],
    faits: faitsConstituants5e(
      'fonctions-programme',
      'groupes-programme',
      'sujet-accord',
      'sujet-pronom',
      'cod',
      'coi',
      'coi-pronom',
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
