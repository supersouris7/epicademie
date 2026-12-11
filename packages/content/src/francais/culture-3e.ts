import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Skill } from '../types.ts';
import { AMOUR, ENGAGEMENT, RAISONS, RECIT_REEL, SCENE, type Banque3e } from './culture-3e.donnees.ts';
import type { Paire } from './culture-6e.donnees.ts';
import type { Guide } from './culture-6e.ts';
import { longue, qcm, relier, saisie } from './lecture-6e.ts';
import type { Notion5e } from './lettres-5e-outils.ts';
import { at, pickN } from './outils.ts';
import type { Fait } from './phrases.donnees.ts';

/**
 * Chapitre « Culture littéraire » (3e) : les quatre entrées de troisième du programme de français du cycle 4
 * (arrêté du 18 février 2026), perspective « S’affirmer, s’émanciper : l’engagement humaniste ». Le programme de
 * 2020, encore celui du brevet, y est rattaché (« Se raconter », « Dénoncer les travers », « Agir dans la cité »).
 */

const prog = (id: string, citation: string): Fait => ({
  id: `l3-prog-${id}`,
  source: 'francais-cycle4-2026',
  citation,
});
const prog2020 = (id: string, citation: string): Fait => ({ id: `l3-prog2020-${id}`, source: 'cycle4-2020', citation });
const acad = (article: string, citation: string, id = article): Fait => ({
  id: `l3-def-${id}`,
  source: `academie-${article}`,
  citation,
});
const tlf = (article: string, citation: string, id = article): Fait => ({
  id: `l3-def-${id}`,
  source: `cnrtl-${article}`,
  citation,
});

interface Aide {
  readonly methode: Rich;
  readonly hint: string;
}

type Notion3e = Omit<Notion5e, 'banque' | 'guide'> & {
  readonly banque: Banque3e;
  readonly guide: Pick<Guide, 'ecrire' | 'piege'> & { readonly paires: Aide };
};

const associer = (rng: Rng, paires: readonly Paire[], aide: Aide): QuestionDraft => {
  const bulle = (...ps: readonly Paire[]) =>
    ps.map(([a, b]) => `Retiens : **${a} → ${b}**, car ${RAISONS[a] ?? ''}.`).join(' ');
  const reponses =
    paires.length > 3
      ? [bulle(...paires.slice(0, 2)), bulle(...paires.slice(2, 4)), bulle(...paires.slice(4))]
      : paires.map((p) => bulle(p));
  return {
    ...relier(rng, 'Associe chaque élément à ce qui lui correspond.', paires, aide),
    steps: [aide.methode, ...reponses],
  };
};

const texteLong = (rng: Rng, l: Banque3e['longs'][number]): QuestionDraft => {
  const q = longue(rng, l, 'Lis le texte en entier. Complète chaque phrase.', l.preuve, l.hint);
  const reponses = [...l.trous.map((t) => t.bon), at(l.saisie.accepted, 0)];
  const [a, b, c, d] = reponses.map((r, i) => `Retiens **${r}** : ${at(l.raisons, i)}.`);
  return { ...q, steps: [l.preuve, `${a} ${b}`, `${c}`, `${d}`] };
};

const draft =
  ({ banque, guide }: Notion3e) =>
  (rng: Rng, level: Level): QuestionDraft => {
    const unSurDeux = () => rng.int(1, 2) === 1;
    switch (level) {
      case 1: {
        const c = rng.pick(banque.decouvrir);
        return qcm(rng, c, 2, { consigne: 'Lis le texte.', methode: c.methode, hint: c.hint });
      }
      case 2: {
        if (unSurDeux()) return associer(rng, pickN(rng, banque.paires, 3), guide.paires);
        const c = rng.pick(banque.reconnaitre);
        return qcm(rng, c, 3, { consigne: 'Observe bien.', methode: c.methode, hint: c.hint });
      }
      case 3:
        return saisie(rng.pick(banque.ecrire), 'À toi d’écrire.', guide.ecrire.methode, guide.ecrire.hint);
      case 4:
        return unSurDeux()
          ? saisie(rng.pick(banque.pieges), 'Lis tout avant de répondre.', guide.piege.methode, guide.piege.hint)
          : associer(rng, pickN(rng, banque.cinq, 5), guide.paires);
      default:
        return texteLong(rng, rng.pick(banque.longs));
    }
  };

const NOTIONS: readonly Notion3e[] = [
  {
    id: 'f3-recit-reel',
    title: 'Le récit à l’épreuve du réel',
    memo: [
      'Une **autobiographie** est le récit qu’une personne compose de sa propre vie.',
      'Un **témoignage** confirme la vérité de ce qu’on a vu ou vécu.',
      'Un récit, inventé ou vécu, peut dire l’**indicible**, ce qu’on peine à exprimer.',
    ],
    programme: prog('recit', 'Montrer, témoigner, réparer : le roman, le récit à l’épreuve du réel'),
    faits: [
      prog('indicible', 'ils mettent des mots sur ce qui est perdu, invisible ou indicible'),
      prog(
        'justice',
        'l’écriture peut être un acte de justice symbolique, une tentative de recomposition des identités brisées',
      ),
      prog2020('soi', 'découvrir différentes formes de l’écriture de'),
      acad('autobiographie', "Récit qu'une personne compose de sa propre vie."),
      tlf('temoignage', "déclaration qui confirme la véracité de ce que l'on a vu, entendu, perçu, vécu"),
    ],
    sens: {
      type: 'savais-tu',
      text: 'Un récit peut mettre des mots sur ce qui est perdu, invisible ou indicible.',
      fait: prog('indicible-sens', 'ils mettent des mots sur ce qui est perdu, invisible ou indicible'),
    },
    banque: RECIT_REEL,
    guide: {
      ecrire: {
        methode: 'Lis la phrase et cherche exactement ce qu’on te demande.',
        hint: 'Relis la question : veut-elle un nom de genre ou un mot du texte ?',
      },
      piege: {
        methode: 'Distingue le moment vécu, le moment écrit et la personne qui raconte.',
        hint: 'Relis chaque phrase en te demandant qui sait quoi, et quand.',
      },
      paires: {
        methode: 'Sépare les genres, les voix et les buts du récit.',
        hint: '« Auto » veut dire soi-même. Un témoin atteste. Une fiction est imaginée.',
      },
    },
  },
  {
    id: 'f3-amour-poesie',
    title: 'L’amour en poésie',
    memo: [
      'Le **lyrisme** exprime les sentiments avec ferveur ; il peut célébrer ou pleurer l’amour.',
      'Une **élégie** est un poème lyrique, mélancolique et tendre.',
      'Repère les images et les répétitions : elles font entendre la joie, l’absence ou la perte.',
    ],
    programme: prog('amour', 'S’unir, se désunir, se réunir en mots : l’amour en poésie'),
    faits: [
      prog('tension', 'la tension entre la célébration de l’amour fou, la joie de vivre'),
      prog('perte', 'le silence de l’absence ou de la distance, la douleur de la perte'),
      acad('lyrisme', 'Expression fervente et exaltée des sentiments'),
      acad('elegie', "Poème lyrique d'un caractère mélancolique et tendre."),
    ],
    sens: {
      type: 'savais-tu',
      text: 'La lecture et l’écriture de poèmes peuvent être une médecine de l’âme par la parole.',
      fait: prog('medecine', 'la lecture et l’écriture peuvent constituer une médecine de l’âme par la parole'),
    },
    banque: AMOUR,
    guide: {
      ecrire: {
        methode: 'Lis les vers et cherche exactement ce qu’on te demande.',
        hint: 'Relis la question : veut-elle un nom appris ou un mot du texte ?',
      },
      piege: {
        methode: 'Compare ce que le poète dit avec ce qu’il fait ou ressent.',
        hint: 'Cherche le mot qui fait changer le sens des vers.',
      },
      paires: {
        methode: 'Cherche la construction de chaque expression avant de nommer.',
        hint: 'Une comparaison a un outil. Une métaphore n’en a pas.',
      },
    },
  },
  {
    id: 'f3-scene-cite',
    title: 'La scène et la Cité',
    memo: [
      'Au théâtre, le **dramaturge** met en scène les conflits de la **Cité**, c’est-à-dire de la société.',
      'La **tragédie** antique puisait dans les **mythes** pour parler des événements de la Cité.',
      'Les **répliques** s’affrontent ; les **didascalies** guident le jeu et les gestes.',
    ],
    programme: prog('scene', 'Représenter, penser, questionner la société au théâtre : la scène et la Cité'),
    faits: [
      prog(
        'tragedie',
        'c’est en lien direct avec les évènements de la Cité que les tragédies antiques puisent dans les',
      ),
      prog('forces', 'expose les forces'),
      prog('questions', 'à s’interroger sur eux-mêmes et sur le monde'),
      acad('dramaturge', 'Auteur de pièces de théâtre.'),
      acad(
        'didascalie',
        'instructions que le poète dramatique donnait aux acteurs sur la manière dont ils devaient jouer sa pièce',
      ),
      tlf(
        'tragedie',
        'Œuvre lyrique et dramatique mettant en scène des acteurs masqués dialoguant et un chœur chantant',
      ),
    ],
    sens: {
      type: 'histoire',
      text: 'Dans l’Antiquité, les tragédies puisaient dans les mythes, en lien avec les évènements de la Cité.',
      fait: prog(
        'tragedie-sens',
        'c’est en lien direct avec les évènements de la Cité que les tragédies antiques puisent dans les',
      ),
    },
    banque: SCENE,
    guide: {
      ecrire: {
        methode: 'Lis la définition ou la scène, puis cherche ce qu’on te demande.',
        hint: 'Relis la question : veut-elle un mot du théâtre ou un mot du texte ?',
      },
      piege: {
        methode: 'Compare les paroles avec les gestes ou les pensées.',
        hint: 'Lis aussi ce qui n’est pas dit tout haut.',
      },
      paires: {
        methode: 'Demande-toi si chaque élément concerne la parole, le jeu ou le groupe.',
        hint: 'Une réplique est dite. Une didascalie ne l’est pas.',
      },
    },
  },
  {
    id: 'f3-ecrivains-engages',
    title: 'Écrivains et journalistes engagés',
    memo: [
      'Un **reportage** recueille sur le terrain des informations et des témoignages.',
      'Un **éditorial** donne l’avis de la direction d’un journal : sépare toujours le fait du jugement.',
      'La **satire** ridiculise des travers, souvent avec l’**ironie** : dire le contraire de sa pensée.',
    ],
    programme: prog('presse', 'Défendre les valeurs humanistes : écrivains et journalistes acteurs de leur temps'),
    faits: [
      prog('essor', 'les écrivains deviennent journalistes'),
      prog('subjectivite', 'sa langue et sa subjectivité ne peuvent manquer de modeler le réel'),
      prog('plume', 'porter la plume dans la plaie'),
      prog('armes', 'peuvent être des armes'),
      prog2020('satire', 'comprendre les raisons, les visées et les'),
      acad('reportage', 'Activité du journaliste qui recueille sur le terrain des informations et des témoignages'),
      acad('editorial', "Article qui exprime, sur une question de fond ou d'actualité, l'opinion de la direction"),
      acad('satire', 'écrite pour critiquer et ridiculiser les mœurs publiques ou les travers'),
      acad('satire', 'Tout écrit ou discours railleur fustigeant', 'satire-extension'),
      acad('ironie', "Procédé consistant à dire le contraire de ce qu'on pense ou veut faire entendre"),
      acad('journaliste', "Personne qui a pour métier de participer à l'élaboration des journaux"),
    ],
    sens: {
      type: 'histoire',
      text: 'Dès le début du XIXe siècle, avec l’essor de la presse, des écrivains deviennent journalistes.',
      fait: prog(
        'essor-sens',
        'Dès le début du XIXe siècle, l’essor de la presse bouleverse le champ littéraire : les écrivains deviennent journalistes',
      ),
    },
    banque: ENGAGEMENT,
    guide: {
      ecrire: {
        methode: 'Lis la définition ou la phrase, puis cherche ce qu’on te demande.',
        hint: 'Relis la question : veut-elle un mot de la presse ou un mot du texte ?',
      },
      piege: {
        methode: 'Sépare le fait, le jugement et le ton de l’auteur.',
        hint: 'Demande-toi si l’auteur pense vraiment ce qu’il écrit.',
      },
      paires: {
        methode: 'Demande-toi si chaque élément informe, juge, se moque ou interpelle.',
        hint: 'Un fait se vérifie. L’ironie dit le contraire de la pensée.',
      },
    },
  },
];

const LECTURE_2020 = new Set(['f3-recit-reel', 'f3-ecrivains-engages']);

const notion = (n: Notion3e): Skill => ({
  id: n.id,
  title: n.title,
  levels: 5,
  version: 1,
  sens: [{ type: n.sens.type, text: n.sens.text, source: n.sens.fait.source, citation: n.sens.fait.citation }],
  lesson: {
    memo: n.memo,
    source: `Programme de français du cycle 4 (arrêté du 18 février 2026), 3e — « ${n.programme.citation} »`,
    sources: [
      ...new Set([
        ...[n.programme, n.sens.fait, ...n.faits].map((f) => f.source),
        'francais-cycle4-2026',
        ...(LECTURE_2020.has(n.id) ? ['cycle4-2020'] : []),
      ]),
    ],
  },
  generate: draft(n),
});

export const FAITS_CULTURE_3E = NOTIONS.flatMap((n) => [n.programme, n.sens.fait, ...n.faits]);
export const BANQUES_CULTURE_3E = [RECIT_REEL, AMOUR, SCENE, ENGAGEMENT] as const;
export const F3_CULTURE: readonly Skill[] = NOTIONS.map(notion);
