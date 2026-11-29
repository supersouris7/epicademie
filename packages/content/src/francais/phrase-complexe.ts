import { choice, num, traps as numTraps } from '../build.ts';
import { r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, Skill } from '../types.ts';
import { at, avecOuSansAccents, avecOuSansPoint, document, pickN, textTraps } from './outils.ts';
import {
  CLASSES,
  COMPLEXES_PIEGES,
  COORDINATION,
  LIENS_DEBUT,
  LIENS_INTRUS,
  LIENS_MILIEU,
  PHRASES_TYPIQUES,
  REUNIONS,
  SENS_PHRASE_COMPLEXE,
  SIMPLES_PIEGES,
  estComplexe,
  estCompose,
  faitPhraseComplexe,
  sourcesPhraseComplexe,
  texteReunion,
  type Classe,
  type Lien,
  type PhraseVerbes,
} from './phrase-complexe.donnees.ts';

/**
 * Chapitre « Phrase simple et phrase complexe » (CM2). Programme de français du cycle 3 (BO du 17 avril 2025) :
 * « Différencier phrase simple et phrase complexe » à partir du repérage des verbes conjugués.
 */
const programme = (id: string) =>
  `Programme de français du cycle 3 (BO du 17 avril 2025), CM2 — « ${faitPhraseComplexe(id).citation} »`;

const ESSAIE_SUJET = 'Change le sujet (« je », « nous »…) : repère le verbe qui change.';
const LISTE = COORDINATION.join(', ');

const cite = (mots: readonly string[]) => mots.map((m) => `« ${m} »`).join(' et ');

/** Une réponse écrite avec ou sans point final. */
const avecPoint = (mot: string): string[] => [mot, `${mot}.`];
/** Écritures acceptées d’un mot ou d’un verbe : point final et accent oublié (les notions ne portent pas sur lui). */
const ecritures = (mot: string): string[] => avecOuSansAccents(mot).flatMap(avecPoint);

const PIEGES: readonly PhraseVerbes[] = [...SIMPLES_PIEGES, ...COMPLEXES_PIEGES];
const TOUTES: readonly PhraseVerbes[] = [...PHRASES_TYPIQUES, ...PIEGES];

/** Ce qu’il faut écarter ou regrouper dans une phrase avant de compter. */
function rappel(p: PhraseVerbes): Rich {
  const out = [
    ...(p.infinitifs.length ? [`Écarte ${cite(p.infinitifs)} : un infinitif ne compte pas.`] : []),
    ...p.verbes.filter(estCompose).map((v) => `Compte « ${v} » pour un seul verbe.`),
  ];
  return out.length ? out.slice(0, 2).join(' ') : 'Lis jusqu’au bout : un sujet peut avoir plusieurs verbes.';
}

// ───────────────────────── 1. Compter les verbes conjugués ─────────────────────────

function piegesDeCompte(n: number, infinitifs: number, composes: number) {
  return numTraps(r(n), [
    ...(infinitifs ? [[n + infinitifs, 'Tu as compté un infinitif. Il ne change pas avec le sujet.'] as const] : []),
    ...(composes
      ? [[n + composes, 'Tu as compté deux fois un temps composé. Ses deux parties font un seul verbe.'] as const]
      : []),
    [n + 1, 'Tu en as compté un de trop. Change le sujet : seul un verbe conjugué change.'],
    [
      n - 1,
      n === 1
        ? 'Il y a au moins un verbe : cherche le mot qui change avec le sujet.'
        : 'Tu en as oublié un. Un sujet peut servir à plusieurs verbes.',
    ],
  ]);
}

function compterDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick(PHRASES_TYPIQUES);
      const n = p.verbes.length;
      const { answer, traps } = choice(
        rng,
        String(n),
        [1, 2, 3]
          .filter((x) => x !== n)
          .map((x) => ({
            label: String(x),
            why:
              x > n
                ? 'Tu en as trop compté : un nom ou un petit mot n’est pas un verbe.'
                : 'Tu en as oublié : lis la phrase jusqu’au bout.',
          })),
      );
      return {
        prompt: `Combien de verbes conjugués y a-t-il dans « ${p.texte} » ?`,
        answer,
        traps,
        hint: 'Cherche les mots qui changent si tu changes le sujet.',
        steps: [
          ESSAIE_SUJET,
          n > 1
            ? `Garde-les : ${cite(p.verbes)}. Ce sont les verbes conjugués.`
            : `Garde ${cite(p.verbes)} : c’est le seul verbe conjugué.`,
          `Compte ce que tu as gardé. La réponse est **${n}**.`,
        ],
      };
    }
    case 2: {
      const p = rng.pick(PIEGES.filter((x) => x.infinitifs.length > 0));
      const bon = cite(p.verbes);
      const premier = at(p.verbes, 0);
      const inf = at(p.infinitifs, 0);
      const { answer, traps } = choice(rng, bon, [
        { label: cite([...p.verbes, inf]), why: `« ${inf} » est à l’infinitif : on ne le compte pas.` },
        { label: cite([inf]), why: `« ${inf} » est à l’infinitif. Cherche le verbe qui change avec le sujet.` },
        {
          label: cite([p.nom, premier]),
          why: `« ${p.nom} » est un nom : il ne se conjugue pas.`,
        },
      ]);
      return {
        prompt: `Quels sont tous les verbes conjugués de « ${p.texte} » ?`,
        answer,
        traps,
        hint: 'Change le sujet dans ta tête. Quels mots changent ? Lesquels restent pareils ?',
        steps: [
          ESSAIE_SUJET,
          `Écarte ${cite(p.infinitifs)} : à l’infinitif, rien ne change.`,
          `Choisis la réponse sans infinitif ni oubli : **${bon}**.`,
        ],
      };
    }
    case 3: {
      const p = rng.pick([...PHRASES_TYPIQUES, ...SIMPLES_PIEGES.filter((x) => !x.verbes.some(estCompose))]);
      const n = p.verbes.length;
      return {
        prompt: `Écris en chiffres le nombre de verbes conjugués : « ${p.texte} »`,
        answer: num(n),
        traps: piegesDeCompte(n, p.infinitifs.length, 0),
        hint: 'Souligne dans ta tête chaque verbe qui change avec son sujet.',
        steps: [
          ESSAIE_SUJET,
          rappel(p),
          n > 1 ? `Compte les verbes gardés : ${cite(p.verbes)}.` : `Compte le seul verbe gardé : ${cite(p.verbes)}.`,
          `Écris **${n}** en chiffres.`,
        ],
      };
    }
    case 4: {
      const p = rng.pick(SIMPLES_PIEGES.filter((x) => x.infinitifs.length === 1 || x.verbes.some(estCompose)));
      const verbe = at(p.verbes, 0);
      const compose = estCompose(verbe);
      const accepted = ecritures(verbe);
      const [aux = '', participe = ''] = verbe.split(' ');
      return {
        prompt: `Cette phrase a un seul verbe conjugué. Écris-le (avec son auxiliaire s’il en a un) : « ${p.texte} »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(
          accepted,
          compose
            ? [
                [aux, 'Il manque la deuxième partie : le temps composé s’écrit en entier.'],
                [participe, 'Il manque l’auxiliaire : c’est lui qui change avec le sujet.'],
                [p.nom, `« ${p.nom} » est un nom : il ne se conjugue pas.`],
              ]
            : [
                [at(p.infinitifs, 0), `« ${at(p.infinitifs, 0)} » est à l’infinitif : il ne change pas.`],
                [`${verbe} ${at(p.infinitifs, 0)}`, 'Écris seulement le verbe conjugué, sans l’infinitif.'],
                [p.nom, `« ${p.nom} » est un nom : il ne se conjugue pas.`],
              ],
        ),
        hint: 'Mets la phrase avec un autre sujet. Regarde tout ce qui change, même en deux mots.',
        steps: [
          'Change le sujet (« je », « nous »…) : regarde tout ce qui change.',
          compose
            ? `Repère « ${aux} », puis « ${participe} » : c’est un seul temps composé.`
            : `Écarte ${cite(p.infinitifs)} : à l’infinitif, rien ne change.`,
          `Écris **${verbe}**.`,
        ],
      };
    }
    default: {
      // Un texte avec au moins un temps composé et un infinitif.
      const compose = rng.pick(PIEGES.filter((x) => x.verbes.some(estCompose)));
      const infinitif = rng.pick(PIEGES.filter((x) => x.infinitifs.length > 0 && x !== compose));
      // Au moins une ligne complexe : compter les lignes ne donne jamais la réponse.
      const autre = rng.pick(TOUTES.filter((x) => estComplexe(x) && x !== compose && x !== infinitif));
      const lignes = rng.shuffle([compose, infinitif, autre]);
      const n = lignes.reduce((s, p) => s + p.verbes.length, 0);
      const inf = lignes.reduce((s, p) => s + p.infinitifs.length, 0);
      const comp = lignes.reduce((s, p) => s + p.verbes.filter(estCompose).length, 0);
      return {
        prompt: 'Lis le texte. Combien de verbes conjugués contient-il en tout ?',
        figure: document(
          'Carnet de la semaine',
          lignes.map((p) => p.texte),
        ),
        answer: num(n),
        traps: piegesDeCompte(n, inf, comp),
        hint: 'Avance ligne par ligne. Méfie-toi des infinitifs et des verbes en deux mots.',
        steps: [
          'Lis le texte ligne par ligne.',
          'Écarte les infinitifs. Compte un temps composé pour un seul verbe.',
          `Relève les verbes : ${lignes.map((p) => cite(p.verbes)).join(' ; ')}.`,
          `Additionne-les. Il y en a **${n}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 2. Phrase simple ou complexe ─────────────────────────

type Sorte = 'simple' | 'complexe';
const SORTES: readonly Sorte[] = ['simple', 'complexe'];
const sorteDe = (p: PhraseVerbes): Sorte => (estComplexe(p) ? 'complexe' : 'simple');

const pourquoiPas = (p: PhraseVerbes): Rich =>
  `« ${p.texte} » a ${p.verbes.length > 1 ? 'plusieurs verbes conjugués' : 'un seul verbe conjugué'} (${cite(p.verbes)}) : elle est ${sorteDe(p)}.`;

function sorteDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
    case 2: {
      const cherchee = rng.pick(SORTES);
      const banque = level === 1 ? PHRASES_TYPIQUES : PIEGES;
      const bon = rng.pick(banque.filter((p) => sorteDe(p) === cherchee));
      const faux = pickN(
        rng,
        banque.filter((p) => sorteDe(p) !== cherchee),
        level === 1 ? 2 : 3,
      );
      const { answer, traps } = choice(
        rng,
        bon.texte,
        faux.map((p) => ({ label: p.texte, why: pourquoiPas(p) })),
      );
      return {
        prompt:
          level === 1
            ? `Quelle phrase est une phrase ${cherchee} ?`
            : `Compte bien les verbes conjugués. Quelle phrase est ${cherchee} ?`,
        answer,
        traps,
        hint: 'Ne regarde pas la longueur : compte les verbes conjugués de chaque phrase.',
        steps: [
          'Cherche les verbes conjugués de chaque phrase. Écarte les infinitifs.',
          'Retiens : un seul verbe, phrase simple ; plusieurs verbes, phrase complexe.',
          `Vérifie la bonne phrase. Elle a ${bon.verbes.length > 1 ? 'plusieurs verbes conjugués' : 'un seul verbe conjugué'} : ${cite(bon.verbes)}.`,
          `Choisis **${bon.texte}**`,
        ],
      };
    }
    case 3: {
      const p = rng.pick(TOUTES);
      const n = p.verbes.length;
      return {
        prompt: `Compte les verbes conjugués, puis choisis la sorte de phrase : « ${p.texte} »`,
        answer: {
          kind: 'cloze',
          parts: ['Nombre de verbes conjugués (en chiffres) : ', '. C’est une phrase ', '.'],
          blanks: [
            { mode: 'text', accepted: [String(n)] },
            { mode: 'list', options: [...SORTES], correct: SORTES.indexOf(sorteDe(p)) },
          ],
        },
        traps: [],
        hint: 'Compte d’abord les verbes qui changent avec le sujet. Le nombre te donne la réponse.',
        steps: [
          ESSAIE_SUJET,
          rappel(p),
          n > 1 ? `Compte les verbes : ${cite(p.verbes)}.` : `Compte le seul verbe : ${cite(p.verbes)}.`,
          `Écris **${n}**, puis choisis **${sorteDe(p)}**.`,
        ],
      };
    }
    case 4: {
      const x = rng.pick(REUNIONS);
      const bon = texteReunion(x);
      // Une virgule avant le mot qui relie reste une écriture correcte ; l’accent oublié est accepté.
      const accepted = [bon, `${x.a}, ${x.mot} ${x.b}.`].flatMap(avecOuSansAccents).flatMap(avecOuSansPoint);
      // Le « œ » est difficile à taper : l’écriture « oe » est aussi acceptée.
      accepted.push(...accepted.filter((t) => t.includes('œ')).map((t) => t.replaceAll('œ', 'oe')));
      return {
        prompt: `Fais une seule phrase complexe. Écris la première phrase, puis « ${x.mot} », puis la seconde : « ${x.a}. » « ${x.b.charAt(0).toUpperCase()}${x.b.slice(1)}. »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [`${x.a}. ${x.mot} ${x.b}.`, 'Enlève le premier point : tu dois faire une seule phrase.'],
          [`${x.a} ${x.b}.`, `Il manque « ${x.mot} » entre les deux parties.`],
          [`${x.a}.`, 'Tu as recopié une phrase simple : elle n’a qu’un verbe conjugué.'],
        ]),
        hint: 'Un seul point, tout à la fin. La seconde partie ne prend plus de majuscule.',
        steps: [
          'Écris la première phrase sans son point.',
          `Ajoute « ${x.mot} », puis la seconde sans majuscule.`,
          'Vérifie : deux verbes conjugués, donc une phrase complexe.',
          `Termine par un seul point : **${bon}**`,
        ],
      };
    }
    default: {
      const simples = pickN(rng, SIMPLES_PIEGES, 2);
      const complexes = pickN(rng, COMPLEXES_PIEGES, 2);
      const lignes = rng.shuffle([...simples, ...complexes]);
      return {
        prompt: 'Lis le texte. Pour chaque ligne, dis si la phrase est simple ou complexe.',
        figure: document(
          'Journal de la classe',
          lignes.map((p) => p.texte),
        ),
        answer: {
          kind: 'cloze',
          parts: ['Ligne 1 : ', '. Ligne 2 : ', '. Ligne 3 : ', '. Ligne 4 : ', '.'],
          blanks: lignes.map((p) => ({
            mode: 'list' as const,
            options: [...SORTES],
            correct: SORTES.indexOf(sorteDe(p)),
          })),
        },
        traps: [],
        hint: 'La longueur et le mot « et » peuvent te tromper. Seuls les verbes conjugués comptent.',
        steps: [
          'Lis chaque ligne et cherche ses verbes conjugués.',
          `Relève-les : ${lignes.map((p) => cite(p.verbes)).join(' ; ')}.`,
          'Compte par ligne : un verbe, simple ; plusieurs verbes, complexe.',
          `Choisis dans l’ordre : **${lignes.map(sorteDe).join(', ')}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 3. Les mots qui relient ─────────────────────────

const autreClasse = (c: Classe): Classe => (c === CLASSES[0] ? at(CLASSES, 1) : at(CLASSES, 0));
const whyClasse = (l: Lien): Rich =>
  l.classe === 'conjonction de coordination'
    ? `« ${l.mot} » fait partie de la liste : ${LISTE}. C’est une conjonction de coordination.`
    : `« ${l.mot} » n’est pas dans la liste ${LISTE}. C’est une conjonction de subordination.`;

const whyAutres = (l: Lien) => [
  { label: l.verbe, why: `« ${l.verbe} » est un verbe conjugué : le mot cherché relie les verbes entre eux.` },
  { label: l.nom, why: `« ${l.nom} » est un nom : il ne sert pas à relier.` },
  { label: l.det, why: `« ${l.det} » est un déterminant : il annonce un nom.` },
];

const blancClasse = (l: Lien) => ({
  mode: 'list' as const,
  options: [...CLASSES],
  correct: CLASSES.indexOf(l.classe),
});

function liensDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const l = rng.pick(LIENS_MILIEU);
      const { answer, traps } = choice(rng, l.mot, whyAutres(l).slice(0, 2));
      return {
        prompt: `Quel mot relie les deux parties de « ${l.texte} » ?`,
        answer,
        traps,
        hint: 'Trouve les deux verbes conjugués. Quel mot fait le pont entre leurs deux parties ?',
        steps: [
          `Cherche les deux verbes conjugués. Le premier est « ${l.verbe} ».`,
          'Repère le mot placé entre leurs deux parties.',
          `Choisis **${l.mot}** : ce mot les relie.`,
        ],
      };
    }
    case 2: {
      const l = rng.pick(LIENS_MILIEU);
      const { answer, traps } = choice(rng, l.classe, [
        { label: autreClasse(l.classe), why: whyClasse(l) },
        { label: 'préposition', why: 'Une préposition ouvre un groupe : dans la cour, sur le lit.' },
        { label: 'déterminant', why: 'Un déterminant se place devant un nom.' },
      ]);
      return {
        prompt: `Choisis la classe grammaticale du mot « ${l.mot} » : « ${l.texte} »`,
        answer,
        traps,
        hint: 'Récite la petite liste des mots de coordination. Ce mot y est-il ?',
        steps: [
          `Regarde « ${l.mot} » : il relie deux parties avec leurs verbes.`,
          `Relis la liste de coordination : ${LISTE}.`,
          l.classe === 'conjonction de coordination'
            ? `Vérifie : « ${l.mot} » y est, donc c’est la coordination.`
            : `Vérifie : « ${l.mot} » n’y est pas, donc c’est la subordination.`,
          `Choisis **${l.classe}**.`,
        ],
      };
    }
    case 3: {
      const l = rng.pick(LIENS_MILIEU);
      const accepted = ecritures(l.mot);
      const [debut = ''] = l.mot.split(' ');
      return {
        prompt: `Écris le mot qui relie les deux verbes conjugués : « ${l.texte} »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          ...(debut === l.mot ? [] : [[debut, 'Ce mot qui relie s’écrit en deux mots.'] as const]),
          ...whyAutres(l).map((o) => [o.label, o.why] as const),
        ]),
        hint: 'Cherche entre la première partie et la seconde. Il peut s’écrire en deux mots.',
        steps: [
          `Cherche les deux verbes conjugués. Le premier est « ${l.verbe} ».`,
          'Cherche entre leurs deux parties le mot qui les relie.',
          `Écris **${l.mot}**.`,
        ],
      };
    }
    case 4: {
      const l = rng.pick(LIENS_DEBUT.concat(LIENS_INTRUS));
      return {
        prompt: `Attention au piège ! Trouve le mot qui relie les verbes conjugués : « ${l.texte} »`,
        answer: {
          kind: 'cloze',
          parts: ['Ce mot est : ', '. C’est une ', '.'],
          blanks: [{ mode: 'text', accepted: ecritures(l.mot) }, blancClasse(l)],
        },
        traps: [],
        hint: 'Il n’est pas toujours au milieu. Et un petit mot peut relier seulement deux noms.',
        steps: [
          'Repère les deux verbes conjugués, même en début de phrase.',
          LIENS_DEBUT.includes(l)
            ? 'Regarde le début : ici, le mot cherché ouvre la phrase.'
            : 'Écarte le « et » ou le « ou » placé entre deux noms.',
          `Relis la liste de coordination : ${LISTE}. « ${l.mot} » ${l.classe === 'conjonction de coordination' ? 'y est' : 'n’y est pas'}.`,
          `Écris **${l.mot}**, puis choisis **${l.classe}**.`,
        ],
      };
    }
    default: {
      const milieu = LIENS_MILIEU.filter((l) => l.classe === 'conjonction de coordination');
      const lignes = rng.shuffle([rng.pick(milieu), rng.pick(LIENS_DEBUT), rng.pick(LIENS_INTRUS)]);
      return {
        prompt: 'Lis le texte. Pour chaque ligne, trouve le mot qui relie les verbes conjugués et sa classe.',
        figure: document(
          'Petites nouvelles',
          lignes.map((l) => l.texte),
        ),
        answer: {
          kind: 'cloze',
          parts: ['Ligne 1 : ', ', ', '. Ligne 2 : ', ', ', '. Ligne 3 : ', ', ', '.'],
          blanks: lignes.flatMap((l) => [{ mode: 'text' as const, accepted: ecritures(l.mot) }, blancClasse(l)]),
        },
        traps: [],
        hint: 'Dans chaque ligne, pars des deux verbes conjugués. Le mot cherché peut ouvrir la phrase.',
        steps: [
          'Repère les deux verbes conjugués de chaque ligne.',
          'Trouve le mot qui relie leurs parties. Il peut ouvrir la phrase.',
          `Relis la liste ${LISTE}. Les autres mots ici sont de subordination.`,
          `Écris : **${lignes.map((l) => `${l.mot} (${l.classe})`).join(' ; ')}**.`,
        ],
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
  readonly generate: Skill['generate'];
}

const skill = (n: Notion): Skill => ({
  id: n.id,
  title: n.title,
  levels: 5,
  version: 2,
  sens: [n.sens],
  lesson: { memo: n.memo, source: programme(n.factId), sources: sourcesPhraseComplexe(n.factId, ...n.faits) },
  generate: n.generate,
});

export const FCM2_PHRASE_COMPLEXE: readonly Skill[] = [
  skill({
    id: 'fcm2-verbes-conjugues',
    title: 'Compter les verbes conjugués',
    memo: [
      'Traque le **verbe conjugué** : il change avec le sujet (je saute, nous sautons).',
      'Ne compte pas l’**infinitif**, comme « sauter ».',
      'Compte un **temps composé** pour un seul verbe : « tu as sauté ».',
    ],
    sens: SENS_PHRASE_COMPLEXE.verbes,
    factId: 'reperage',
    faits: ['modes-personnels', 'modes-non-personnels', 'composes', 'temps-composes'],
    generate: compterDraft,
  }),
  skill({
    id: 'fcm2-phrase-simple-complexe',
    title: 'Phrase simple ou phrase complexe',
    memo: [
      'Une **phrase simple** a un seul **verbe conjugué** : « Le lion rugit. »',
      'Une **phrase complexe** en a au moins deux : « Le lion rugit et bâille. »',
      'Compte les verbes conjugués, pas les mots !',
    ],
    sens: SENS_PHRASE_COMPLEXE.phrases,
    factId: 'reperage',
    faits: ['simple-complexe', 'sujet-une-fois', 'modes-non-personnels', 'composes'],
    generate: sorteDraft,
  }),
  skill({
    id: 'fcm2-mots-qui-relient',
    title: 'Les mots qui relient dans la phrase complexe',
    memo: [
      'Cherche le mot qui relie deux parties, chacune avec son **verbe conjugué**.',
      '**Conjonction de coordination** : mais, ou, et, or, ni, car.',
      '**Conjonction de subordination**, par exemple quand ou si : « Quand il neige, je skie. »',
    ],
    sens: SENS_PHRASE_COMPLEXE.liens,
    factId: 'subordination-programme',
    faits: [
      'coordination-programme',
      'coordination-mot',
      'coordination-liste',
      'subordination-mot',
      'subordination-temps',
      'subordination-cause',
      'subordination-hypothese',
    ],
    generate: liensDraft,
  }),
];
