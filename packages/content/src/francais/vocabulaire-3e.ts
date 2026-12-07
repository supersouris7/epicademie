import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import { notion3e } from './grammaire-3e-outils.ts';
import { aChoisir, aEcrire, aRelier, completer, qcm, relier, saisie, segment, texte } from './grammaire-5e-outils.ts';
import { aCompleter } from './texte-a-trous-4e.ts';
import { at, avecOuSansAccents, pickN } from './outils.ts';
import {
  ECRITURES_FIGURE,
  ECRITURES_VALEUR,
  EFFET_FIGURE,
  ELEMENTS,
  FAITS_CONNOTATION,
  FAITS_FIGURES_3E,
  FIGURES,
  GROUPES_CONNOTES,
  LEXIQUE,
  MOTS_SAVANTS,
  PASSAGES_LEXIQUE,
  PHRASES_FIGURES,
  SENS_CONNOTATION_3E,
  SENS_ETYMOLOGIE,
  SENS_FIGURES_3E,
  SENS_LEXIQUE_3E,
  faitsVocabulaire3e,
  type Element,
  type GroupeConnote,
  type MotConnote,
  type MotLexique,
  type MotSavant,
  type NomFigure,
  type PhraseFigure,
  type Valeur,
} from './vocabulaire-3e.donnees.ts';

/**
 * Chapitre « Vocabulaire » (3e). Programme de français du cycle 4 (BO n° 10 de 2026), troisième : « Comprendre et
 * exploiter la formation lexicale », « Maitriser les outils d’analyse stylistique essentiels », « Distinguer la
 * dénotation et la connotation » et « Compléter son lexique de l’analyse littéraire ».
 */

// ───────────────────────── 1. Étymologie et formation savante ─────────────────────────

const element = (forme: string): Element => {
  const e = ELEMENTS.find((x) => x.forme === forme);
  if (!e) throw new Error(`élément inconnu : ${forme}`);
  return e;
};

/** « « anthropo- » (l’homme) et « -logie » (l’étude, la science) » */
const decrit = (m: MotSavant): string =>
  m.racine
    ? `« ${m.racine} » et ${m.parts.map((p) => `« ${p} » (${element(p).sens})`).join(' et ')}`
    : m.parts.map((p) => `« ${p} » (${element(p).sens})`).join(' et ');

const deuxElements = MOTS_SAVANTS.filter((m) => m.parts.length === 2);

function etymologieDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const m = rng.pick(MOTS_SAVANTS);
      const e = element(rng.pick(m.parts));
      return qcm(
        rng,
        e.sens,
        pickN(
          rng,
          ELEMENTS.filter((x) => x.sens !== e.sens),
          2,
        ).map((x) => [x.sens, `« ${x.sens} » est le sens de « ${x.forme} », pas de « ${e.forme} ».`] as const),
        {
          prompt: `Dans « ${m.mot} », choisis le sens de l’élément « ${e.forme} ».`,
          hint: 'Pense à un autre mot que tu connais avec cet élément, puis à ce qu’il veut dire.',
          etapes: [
            `Repère l’élément « ${e.forme} » dans le mot « ${m.mot} ».`,
            `Cherche un autre mot qui contient « ${e.forme} » et devine son sens.`,
          ],
        },
      );
    }
    case 2: {
      const cible = rng.pick(ELEMENTS);
      const bon = rng.pick(MOTS_SAVANTS.filter((m) => m.parts.includes(cible.forme)));
      const faux = pickN(
        rng,
        MOTS_SAVANTS.filter((m) => !m.parts.includes(cible.forme)),
        3,
      );
      return qcm(
        rng,
        bon.mot,
        faux.map(
          (m) => [m.mot, `« ${m.mot} » est formé de ${decrit(m)} : aucun ne signifie « ${cible.sens} ».`] as const,
        ),
        {
          prompt: `Choisis le mot qui contient l’élément qui signifie « ${cible.sens} ».`,
          hint: 'Découpe chaque mot en deux morceaux et pense au sens de chacun.',
          etapes: [
            `Cherche, dans chaque mot, un élément qui veut dire « ${cible.sens} ».`,
            'Écarte les mots dont les éléments ont un autre sens.',
          ],
        },
      );
    }
    case 3: {
      const m = rng.pick(deuxElements);
      const [a, b] = m.parts.map(element) as [Element, Element];
      const proches = deuxElements.filter((x) => x.mot !== m.mot && x.parts.some((p) => m.parts.includes(p)));
      const autres =
        proches.length >= 2
          ? proches
          : pickN(
              rng,
              deuxElements.filter((x) => x.mot !== m.mot),
              2,
            );
      // « philo- » et « anthropo- » ne se collent pas tels quels : la consigne le dit.
      const retouche = m.mot === 'philanthrope';
      return saisie(
        avecOuSansAccents(m.mot),
        autres
          .slice(0, 2)
          .map((x) => [x.mot, `« ${x.mot} » est formé de ${decrit(x)} : ce ne sont pas les éléments donnés.`] as const),
        {
          prompt:
            retouche || rng.int(0, 1) === 0
              ? `Assemble les deux éléments et écris le mot qui désigne ${m.designe}.`
              : `Mets les deux éléments bout à bout et écris le mot savant qui veut dire « ${m.designe} ».`,
          figure: texte([`${a.forme} : ${a.sens}`, `${b.forme} : ${b.sens}`], 'Les éléments'),
          hint: retouche
            ? 'Garde l’ordre donné, mais change un peu les voyelles à la jonction et à la fin.'
            : 'Mets les éléments bout à bout, dans l’ordre donné, sans trait d’union.',
          etapes: [
            'Lis les deux éléments et leur sens.',
            retouche
              ? 'Colle-les dans l’ordre. Enlève le « o » de « philo- » et change le dernier « o » en « e ».'
              : 'Mets-les bout à bout, dans l’ordre donné.',
          ],
        },
      );
    }
    case 4: {
      const m = rng.pick(MOTS_SAVANTS);
      const e = element(rng.pick(m.parts));
      const piege: (readonly [string, string])[] = m.parts
        .filter((p) => p !== e.forme)
        .map((p) => [p, `« ${p} » signifie « ${element(p).sens} », pas « ${e.sens} ».`] as const);
      if (m.racine) piege.push([m.racine, `« ${m.racine} » est un mot français : l’élément savant est la fin du mot.`]);
      // Dans « philanthrope », l'élément se lit « anthrope » : cette écriture est juste aussi.
      const lu = m.mot === 'philanthrope' && e.forme === 'anthropo-' ? ['anthrope', '-anthrope'] : [];
      return saisie([...e.ecritures, ...lu], piege, {
        prompt: `Écris l’élément du mot « ${m.mot} » qui signifie « ${e.sens} ».`,
        hint: 'Découpe le mot en morceaux et cherche le sens de chacun.',
        etapes: [
          `Décompose le mot « ${m.mot} » en deux morceaux.`,
          `Cherche lequel des morceaux signifie « ${e.sens} ».`,
        ],
      });
    }
    default: {
      const m = rng.pick(deuxElements);
      const [a, b] = m.parts.map(element) as [Element, Element];
      const sensDe = (e: Element) => {
        const options = [
          e.sens,
          ...pickN(
            rng,
            ELEMENTS.filter((x) => x.sens !== e.sens),
            3,
          ).map((x) => x.sens),
        ];
        return aChoisir(`Sens de « ${e.forme} » :`, rng.shuffle(options), e.sens);
      };
      return completer(
        [sensDe(a), sensDe(b), aChoisir(`Langue d’origine de « ${b.forme} » :`, ['grec', 'latin'], b.langue)],
        {
          prompt: 'Lis la phrase. Pour chaque trou, choisis la bonne réponse.',
          figure: texte([m.phrase], 'La phrase'),
          hint: 'Découpe le mot savant en deux éléments, puis cherche le sens et l’origine de chacun.',
          etapes: [
            'Lis la phrase et repère le mot savant.',
            'Décompose-le en deux éléments et cherche le sens de chacun.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 2. Figures de style ─────────────────────────

const phrases = (niveau: PhraseFigure['niveau']) => PHRASES_FIGURES.filter((p) => p.niveau === niveau);

const pasUne = (f: NomFigure, p: PhraseFigure) => `Pas une ${f} : elle ${EFFET_FIGURE[f]}. Ici, ${p.preuve}.`;

const ETAPES_FIGURE = [
  'Lis la phrase en cherchant des mots opposés, une exagération, une répétition ou une montée.',
] as const;
const HINT_FIGURE = 'Cherche des mots opposés, une exagération, une répétition ou des termes de plus en plus forts.';

function figuresDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick(phrases('typique'));
      return qcm(
        rng,
        p.figure,
        pickN(
          rng,
          FIGURES.filter((f) => f !== p.figure),
          2,
        ).map((f) => [f, pasUne(f, p)] as const),
        {
          prompt: 'Lis la phrase. Choisis sa figure de style.',
          figure: texte([p.texte], 'La phrase'),
          hint: HINT_FIGURE,
          etapes: [...ETAPES_FIGURE, `Observe : ${p.preuve}.`],
        },
      );
    }
    case 2: {
      const p = rng.pick(phrases('subtil'));
      return qcm(
        rng,
        p.figure,
        FIGURES.filter((f) => f !== p.figure).map((f) => [f, pasUne(f, p)] as const),
        {
          prompt: 'Lis la phrase. Choisis la figure de style qu’elle emploie.',
          figure: texte([p.texte], 'La phrase'),
          hint: HINT_FIGURE,
          etapes: [...ETAPES_FIGURE, `Observe : ${p.preuve}.`],
        },
      );
    }
    case 3: {
      const p = rng.pick(phrases('typique'));
      return saisie(
        ECRITURES_FIGURE(p.figure),
        FIGURES.filter((f) => f !== p.figure).map((f) => [f, pasUne(f, p)] as const),
        {
          prompt: 'Lis la phrase. Écris le nom de sa figure de style.',
          figure: texte([p.texte], 'La phrase'),
          hint: HINT_FIGURE,
          etapes: [...ETAPES_FIGURE, `Observe : ${p.preuve}.`],
        },
      );
    }
    case 4: {
      const p = rng.pick(phrases('subtil'));
      const autre = rng.pick(phrases('typique').filter((x) => x.figure !== p.figure));
      const premiere = rng.int(0, 1) === 0;
      const lignes = premiere ? [p.texte, autre.texte] : [autre.texte, p.texte];
      const k = premiere ? 1 : 2;
      return saisie(
        ECRITURES_FIGURE(p.figure),
        [
          [autre.figure, `Ce nom correspond à l’autre phrase : ${autre.preuve}.`],
          ...FIGURES.filter((f) => f !== p.figure && f !== autre.figure).map((f) => [f, pasUne(f, p)] as const),
        ],
        {
          prompt: `Lis les deux phrases. Écris la figure de style de la phrase ${k}.`,
          figure: texte(lignes, 'Les phrases'),
          hint: HINT_FIGURE,
          etapes: [`Relis seulement la phrase ${k}.`, ...ETAPES_FIGURE.slice(0, 1), `Observe : ${p.preuve}.`],
        },
      );
    }
    default: {
      const noms = rng.shuffle(pickN(rng, FIGURES, 3));
      const lignes = noms.map((f) => rng.pick(phrases('typique').filter((p) => p.figure === f)));
      // Le texte seul décide des trous : un même extrait pose toujours les mêmes questions.
      const [x, y, z] = [0, 1, 2] as const;
      const effets = FIGURES.map((f) => `Elle ${EFFET_FIGURE[f]}`);
      const nomDe = (i: number) => at(noms, i);
      return completer(
        [
          aChoisir(`Figure de la ligne ${x + 1} :`, [...FIGURES], nomDe(x)),
          aChoisir(`Figure de la ligne ${y + 1} :`, [...FIGURES], nomDe(y)),
          aChoisir(`Ce que fait la figure de la ligne ${z + 1} :`, effets, `Elle ${EFFET_FIGURE[nomDe(z)]}`),
        ],
        {
          prompt: 'Lis l’extrait de discours. Pour chaque trou, choisis la bonne réponse.',
          figure: texte(
            lignes.map((l) => l.texte),
            'Extrait d’un discours',
          ),
          hint: 'Cherche dans chaque ligne des mots opposés, une exagération, une répétition ou une montée.',
          etapes: [
            'Lis chaque ligne et repère ce qui la rend particulière.',
            'Associe chaque ligne à sa figure, puis cherche ce que fait la figure demandée.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 3. Connotation ─────────────────────────

interface MotDeGroupe extends MotConnote {
  readonly groupe: GroupeConnote;
}

const TOUS_LES_MOTS: readonly MotDeGroupe[] = GROUPES_CONNOTES.flatMap((groupe) =>
  groupe.mots.map((m) => ({ ...m, groupe })),
);
const deValeur = (v: Valeur) => TOUS_LES_MOTS.filter((m) => m.valeur === v);

const DIT_DE = (m: MotConnote): string =>
  m.valeur === 'neutre'
    ? 'décrit sans juger'
    : m.valeur === 'mélioratif'
      ? 'valorise ce qu’il désigne'
      : 'rabaisse ce qu’il désigne';

const autreMot = (m: MotDeGroupe): MotConnote =>
  at(
    m.groupe.mots.filter((x) => x.mot !== m.mot),
    0,
  );

function connotationDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick(deValeur('péjoratif'));
      const autres = pickN(
        rng,
        TOUS_LES_MOTS.filter((m) => m.valeur !== 'péjoratif' && m.groupe !== p.groupe),
        2,
      );
      return qcm(
        rng,
        p.mot,
        autres.map((m) => [m.mot, `« ${m.mot} » ${DIT_DE(m)} : ce n’est pas un mot péjoratif.`] as const),
        {
          prompt: 'Choisis le mot péjoratif, c’est-à-dire le mot qui porte un jugement défavorable.',
          hint: 'Cherche le mot qui critique ou qui rabaisse ce qu’il désigne.',
          etapes: ['Lis les trois mots un à un.', 'Écarte les mots qui décrivent sans juger ou qui valorisent.'],
        },
      );
    }
    case 2: {
      const n = rng.pick(deValeur('neutre'));
      const m = rng.pick(deValeur('mélioratif'));
      const p = rng.pick(deValeur('péjoratif'));
      const mots = rng.shuffle([n, m, p]);
      return relier(
        rng,
        mots.map((x) => ({ gauche: x.mot, droite: x.valeur, cle: x.mot })),
        {
          prompt: 'Associe chaque mot à sa valeur : neutre, mélioratif ou péjoratif.',
          figure: aRelier(mots.map((x) => x.mot)),
          hint: 'Un mot neutre décrit sans juger ; les deux autres jugent en bien ou en mal.',
          etapes: [
            'Cherche d’abord le mot qui décrit sans juger : il est neutre.',
            'Demande-toi si chacun des autres mots valorise ou rabaisse.',
          ],
        },
      );
    }
    case 3: {
      const m = rng.pick([...deValeur('péjoratif'), ...deValeur('mélioratif')]);
      const v = m.valeur === 'péjoratif' ? 'péjoratif' : 'mélioratif';
      const contraire = v === 'péjoratif' ? 'mélioratif' : 'péjoratif';
      const equivalent = autreMot(m);
      return saisie(
        ECRITURES_VALEUR[v].flatMap((e) => avecOuSansAccents(e)),
        [
          [
            at(ECRITURES_VALEUR[contraire], 0),
            `« ${m.mot} » ${DIT_DE(m)} : sa connotation est ${at(ECRITURES_VALEUR[v], 0)}.`,
          ],
          ['neutre', `« ${m.mot} » juge ce qu’il désigne : sa connotation n’est pas neutre.`],
        ],
        {
          prompt: `Lis la phrase. Écris en un mot la connotation du mot « ${m.mot} ».`,
          figure: texte([m.phrase], 'La phrase'),
          hint: `Compare avec « ${equivalent.mot} », qui désigne la même chose : « ${m.mot} » juge-t-il en bien ou en mal ?`,
          etapes: [
            `Compare « ${m.mot} » avec « ${equivalent.mot} », qui désigne la même chose.`,
            `Demande-toi si « ${m.mot} » valorise ou rabaisse.`,
          ],
        },
      );
    }
    case 4: {
      const favorable = rng.int(0, 3) === 0;
      const m = rng.pick(deValeur(favorable ? 'mélioratif' : 'péjoratif'));
      const autre = rng.pick(m.groupe.mots.filter((x) => x.mot !== m.mot && x.valeur !== m.valeur));
      const premiere = rng.int(0, 1) === 0;
      const lignes = premiere ? [m.phrase, autre.phrase] : [autre.phrase, m.phrase];
      return saisie(
        avecOuSansAccents(m.mot),
        [[autre.mot, `« ${autre.mot} » ${DIT_DE(autre)} : il ne porte pas ce jugement.`]],
        {
          prompt: `Lis les deux phrases. Écris le mot qui porte un jugement ${favorable ? 'favorable' : 'défavorable'}.`,
          figure: texte(lignes, 'Les phrases'),
          hint: 'Les deux phrases ne changent que par un mot : compare ces deux mots.',
          etapes: [
            'Repère le seul mot qui change d’une phrase à l’autre.',
            `Demande-toi lequel ${favorable ? 'valorise' : 'rabaisse'} ce qu’il désigne.`,
          ],
        },
      );
    }
    default: {
      const g = rng.pick(GROUPES_CONNOTES.filter((x) => x.mots.some((m) => m.valeur === 'neutre')));
      const p = at(
        g.mots.filter((m) => m.valeur === 'péjoratif'),
        0,
      );
      const n = at(
        g.mots.filter((m) => m.valeur === 'neutre'),
        0,
      );
      const lignes = rng.shuffle([`Premier témoin : « ${n.phrase} »`, `Second témoin : « ${p.phrase} »`]);
      const jugement = 'un jugement défavorable';
      return completer(
        [
          aEcrire('Mot péjoratif :', ...avecOuSansAccents(p.mot)),
          aChoisir(
            'Les deux témoins parlent de :',
            rng.shuffle(['la même réalité', 'deux réalités différentes']),
            'la même réalité',
          ),
          aChoisir(
            'Le mot péjoratif ajoute :',
            rng.shuffle([jugement, 'un sens totalement différent', 'une information chiffrée']),
            jugement,
          ),
        ],
        {
          prompt: 'Lis les deux phrases. Pour chaque trou, écris ou choisis la bonne réponse.',
          figure: texte(lignes, 'Les deux témoignages'),
          hint: 'Compare les deux phrases : qu’est-ce qui change, à part un mot ?',
          etapes: [
            'Lis les deux phrases et repère le seul mot qui change.',
            'Demande-toi si les deux mots désignent la même chose et lequel juge.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 4. Lexique de l'engagement et des émotions ─────────────────────────

const autreDomaine = (m: MotLexique) => LEXIQUE.filter((x) => x.domaine !== m.domaine);

const emotions = LEXIQUE.filter((m) => m.domaine === 'émotion');

function lexiqueDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const m = rng.pick(LEXIQUE);
      return qcm(
        rng,
        m.definition,
        pickN(rng, autreDomaine(m), 2).map(
          (x) => [x.definition, `« ${x.definition} » est le sens de « ${x.mot} ».`] as const,
        ),
        {
          prompt: `Choisis le sens du mot « ${m.mot} ».`,
          hint: 'Écarte les définitions qui parlent d’un autre sujet, puis relis les mots proches.',
          etapes: [
            `Lis les trois définitions et cherche celle qui va avec « ${m.mot} ».`,
            'Écarte les définitions qui décrivent un autre mot.',
          ],
        },
      );
    }
    case 2: {
      const m = rng.pick(emotions);
      const options = pickN(
        rng,
        emotions.filter((x) => x.mot !== m.mot && !m.proches.includes(x.mot) && !x.proches.includes(m.mot)),
        3,
      );
      return qcm(
        rng,
        m.gn,
        options.map((x) => [x.gn, `« ${x.mot} » : ${x.definition}. Ce n’est pas le sens de cette phrase.`] as const),
        {
          prompt: 'Lis la phrase. Choisis le mot qui complète le trou.',
          figure: texte([m.phrase], 'La phrase'),
          hint: 'Cherche dans la phrase l’indice qui dit quelle émotion est ressentie.',
          etapes: [
            'Lis la phrase et repère l’indice qui décrit l’émotion.',
            'Écarte les mots dont le sens ne va pas avec cet indice.',
          ],
        },
      );
    }
    case 3: {
      const m = rng.pick(LEXIQUE);
      const autres = pickN(
        rng,
        LEXIQUE.filter((x) => x.mot !== m.mot && x.domaine === m.domaine),
        2,
      );
      return saisie(
        [...m.ecritures.flatMap((e) => avecOuSansAccents(e))],
        autres.map((x) => [x.mot, `« ${x.mot} » veut dire : ${x.definition}.`] as const),
        {
          prompt: `Écris le mot qui correspond à cette définition : « ${m.definition} ».`,
          hint: `Pense à un mot ${m.domaine === 'émotion' ? 'qui nomme une émotion' : 'du vocabulaire de l’engagement'}.`,
          etapes: [
            'Lis la définition et repère l’idée principale.',
            `Cherche un mot ${m.domaine === 'émotion' ? 'd’émotion' : 'd’engagement'} qui dit cette idée.`,
          ],
        },
      );
    }
    case 4: {
      const mots = pickN(rng, LEXIQUE, 5);
      return relier(
        rng,
        mots.map((m) => ({ gauche: m.mot, droite: m.definition, cle: m.mot, resume: m.court })),
        {
          prompt: 'Associe chaque mot à sa définition.',
          figure: aRelier(mots.map((m) => m.mot)),
          hint: 'Commence par les mots dont tu es sûr, puis écarte leurs définitions.',
          etapes: [
            'Associe d’abord les mots dont tu es sûr.',
            'Écarte leurs définitions, puis relis celles qui restent.',
          ],
        },
      );
    }
    default: {
      const passage = rng.pick(PASSAGES_LEXIQUE);
      return aCompleter(
        passage.map((t) => {
          const options = rng.shuffle(t.options);
          return segment(t.avant, { mode: 'list', options, correct: options.indexOf(t.bon) }, t.apres);
        }),
        {
          prompt: 'Lis le texte. Pour chaque trou, choisis le mot qui convient.',
          hint: 'Lis chaque phrase en entier : le mot choisi doit avoir le bon sens et être bien construit.',
          etapes: [
            'Lis la phrase et repère ce que le trou doit exprimer.',
            'Écarte les mots dont le sens ou la construction ne conviennent pas.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── Notions ─────────────────────────

export const F3_VOCABULAIRE: readonly Skill[] = [
  notion3e({
    id: 'f3-etymologie-savante',
    title: 'Étymologie et formation savante',
    memo: [
      'Beaucoup de mots **savants** sont formés d’**éléments de composition** venus du grec ou du latin.',
      'Exemple : « micro- » veut dire « petit » et « méga- » veut dire « grand ».',
      'L’**étymologie** raconte l’origine d’un mot : apprends le sens des éléments pour deviner un mot nouveau.',
    ],
    faits: [
      ...faitsVocabulaire3e('v3-prog-formation', 'v4-el-micro', 'v4-el-mega'),
      ...ELEMENTS.flatMap((e) => faitsVocabulaire3e(...e.faits)),
      ...MOTS_SAVANTS.flatMap((m) => faitsVocabulaire3e(...m.faits)),
    ],
    sens: SENS_ETYMOLOGIE,
    generate: etymologieDraft,
  }),
  notion3e({
    id: 'f3-figures-style',
    title: 'Antithèse, hyperbole, anaphore, gradation',
    memo: [
      'L’**antithèse** oppose deux idées contraires ; l’**hyperbole** grossit la réalité.',
      'L’**anaphore** répète un mot au début de chaque phrase ; la **gradation** monte pas à pas.',
      'Au brevet, nomme la **figure de style**, puis explique l’effet qu’elle produit.',
    ],
    faits: [...faitsVocabulaire3e('v3-prog-style'), ...faitsVocabulaire3e(...Object.values(FAITS_FIGURES_3E))],
    sens: SENS_FIGURES_3E,
    generate: figuresDraft,
  }),
  notion3e({
    id: 'f3-connotation',
    title: 'La connotation',
    memo: [
      'La **dénotation** est le sens de base d’un mot, celui du dictionnaire.',
      'La **connotation** est ce que le mot suggère en plus : un mot **mélioratif** valorise, un mot **péjoratif** rabaisse.',
      'Exemple : « avare » et « économe » dépensent peu, mais « avare » juge.',
    ],
    faits: [
      ...faitsVocabulaire3e('v3-prog-connotation', ...FAITS_CONNOTATION),
      ...GROUPES_CONNOTES.flatMap((g) => faitsVocabulaire3e(...g.mots.map((m) => m.faitId))),
    ],
    sens: SENS_CONNOTATION_3E,
    generate: connotationDraft,
  }),
  notion3e({
    id: 'f3-lexique-engagement-emotions',
    title: 'Le lexique de l’engagement et des émotions',
    memo: [
      '**Militer**, **revendiquer** et **dénoncer** sont des verbes de l’engagement : on défend une cause, un droit ou la vérité.',
      'Un **plaidoyer** soutient une cause ; un **pamphlet** attaque d’un ton vif.',
      'Les émotions se nuancent : **indignation** devant l’injustice, **compassion** pour la douleur d’autrui, **effroi** devant ce qui fait peur.',
    ],
    faits: [...faitsVocabulaire3e('v3-prog-lexique'), ...LEXIQUE.flatMap((m) => faitsVocabulaire3e(...m.faits))],
    sens: SENS_LEXIQUE_3E,
    generate: lexiqueDraft,
  }),
];
