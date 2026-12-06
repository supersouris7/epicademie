import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import { aChoisir, ecritures, qcm, relier, saisie, segment, texte, aRelier } from './grammaire-5e-outils.ts';
import { aCompleter } from './texte-a-trous-4e.ts';
import { notion4e } from './grammaire-4e-outils.ts';
import { at, avecOuSansAccents, pickN } from './outils.ts';
import {
  ELEMENTS,
  FAITS_FIGURES,
  FAITS_RELATIONS,
  FAIT_LOCUTION,
  GLISSEMENTS,
  HOMONYMES,
  LOCUTIONS,
  MOTS_SAVANTS,
  PAIRES,
  PHRASES_FIGURES,
  POLYSEMIQUES,
  SENS_COMPOSITION_4E,
  SENS_FIGURES_4E,
  SENS_INTENSITE_4E,
  SENS_LEXIQUE_4E,
  SENS_LOCUTIONS_4E,
  SENS_POLYSEMIE_4E,
  SERIES,
  TERMES,
  element,
  faitsVocabulaire4e,
  faitVocabulaire4e,
  type Element,
  type Figure,
  type Glissement,
  type Locution,
  type PhraseFigure,
  type Serie,
  type Terme,
} from './vocabulaire-4e.donnees.ts';

/**
 * Chapitre « Vocabulaire » (4e). Programme de français du cycle 4 (BO n° 10 de 2026), quatrième : « Enrichir son
 * vocabulaire », « Identifier les types de relations entre les mots » et « Réemployer son lexique et jouer avec
 * les mots ».
 */

const ecritMot = (mot: string, genre: 'm' | 'f'): string[] => {
  const voyelle = /^[aeiouyéèêàâîïôûh]/i.test(mot);
  const articles = genre === 'm' ? ['un', 'le'] : ['une', 'la'];
  const formes = voyelle
    ? [mot, `un${genre === 'f' ? 'e' : ''} ${mot}`, `l’${mot}`, `l'${mot}`]
    : [mot, ...articles.map((a) => `${a} ${mot}`)];
  return ecritures(...formes.flatMap(avecOuSansAccents));
};

/** Mot seul, avec ou sans accents. */
const motSeul = (...mots: readonly string[]): string[] => ecritures(...mots.flatMap(avecOuSansAccents));

const ordonnerDraft = (
  rng: Rng,
  ordre: readonly string[],
  c: { prompt: string; hint: string; etapes: readonly string[] },
): QuestionDraft => {
  let idx = rng.shuffle(ordre.map((_, i) => i));
  if (idx.every((v, i) => v === i)) idx = [...idx].reverse();
  return {
    prompt: c.prompt,
    hint: c.hint,
    steps: [...c.etapes, `Retiens l’ordre : **${ordre.join(' → ')}**.`],
    answer: {
      kind: 'order',
      items: idx.map((i) => at(ordre, i)),
      correct: ordre.map((_, i) => idx.indexOf(i)),
    },
    targetSeconds: 90,
  };
};

// ───────────────────────── 1. Lexique du théâtre et du roman ─────────────────────────

const lieu = (t: Terme) => (t.domaine === 'théâtre' ? 'du théâtre' : 'd’un roman');
const initiale = (t: Terme) => `« ${t.mot.charAt(0)} », ${t.mot.length} lettres`;

const etapesTerme = (t: Terme) => [
  'Lis la définition et repère ses mots importants.',
  `Demande-toi de quoi elle parle : ici, ${lieu(t)}.`,
  'Écarte les mots dont tu connais une autre définition.',
];

const pieges = (autres: readonly Terme[]) => autres.map((x) => [x.mot, x.piege] as const);

function lexiqueDraft(rng: Rng, level: Level): QuestionDraft {
  const t = rng.pick(TERMES);
  const memeDomaine = TERMES.filter((x) => x.domaine === t.domaine && x.mot !== t.mot);
  const autreDomaine = TERMES.filter((x) => x.domaine !== t.domaine);
  switch (level) {
    case 1:
      return qcm(rng, t.mot, pieges(pickN(rng, autreDomaine, 2)), {
        prompt: `Choisis le mot qui correspond à la définition : « ${t.definition} ».`,
        hint: 'Lis chaque mot et cherche celui dont tu connais la définition.',
        etapes: etapesTerme(t),
      });
    case 2:
      return qcm(rng, t.mot, pieges(pickN(rng, memeDomaine, 3)), {
        prompt: `Quel mot correspond à cette définition ? « ${t.definition} »`,
        hint: 'Les quatre mots parlent du même genre : compare leurs définitions.',
        etapes: etapesTerme(t),
      });
    case 3:
      return saisie(
        ecritMot(t.mot, t.genre),
        pieges(pickN(rng, memeDomaine, 3)).map(([m, why]) => [m, why] as const),
        {
          prompt: `Écris le mot qui correspond (il commence par ${initiale(t)}) : « ${t.definition} ».`,
          hint: `Pense au vocabulaire ${lieu(t)}.`,
          etapes: [
            'Lis la définition en entier.',
            `Cherche un mot ${lieu(t)} qui commence par « ${t.mot.charAt(0)} ».`,
            'Vérifie que le nombre de lettres correspond.',
          ],
        },
      );
    case 4: {
      const choisis = pickN(rng, TERMES, 5);
      return relier(
        rng,
        choisis.map((x) => ({ gauche: x.mot, droite: x.definition, cle: x.mot, resume: x.court })),
        {
          prompt: 'Relie chaque mot à sa définition.',
          figure: aRelier(choisis.map((x) => x.mot)),
          hint: 'Commence par les mots dont tu es sûr, puis élimine.',
          etapes: [
            'Lis les cinq mots, puis les cinq définitions.',
            'Relie d’abord les mots que tu connais bien.',
            'Relie les autres par élimination.',
          ],
        },
      );
    }
    default: {
      const trois = pickN(rng, TERMES, 3);
      const extras = pickN(
        rng,
        TERMES.filter((x) => !trois.includes(x)),
        2,
      );
      const options = rng.shuffle([...trois, ...extras]).map((x) => x.mot);
      return aCompleter(
        trois.map((x) => segment(x.situation.avant, aChoisir('', options, x.mot).blank, x.situation.apres)),
        {
          prompt: 'Lis les trois phrases. Complète chacune avec le mot qui convient.',
          ajout: `Les mots à placer : ${options.join(' · ')}`,
          hint: 'Chaque mot ne sert qu’une fois : repère l’indice de chaque phrase.',
          etapes: [
            'Lis la première phrase et repère son indice : qui parle, et à qui ?',
            'Cherche dans la liste le mot qui correspond à cet indice.',
            'Fais de même pour les deux autres phrases.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 2. Locutions et glissements de sens ─────────────────────────

const autresSens = (rng: Rng, l: Locution, n: number) =>
  pickN(
    rng,
    LOCUTIONS.filter((x) => x.forme !== l.forme),
    n,
  );

const piegesLocution = (l: Locution, autres: readonly Locution[]) => [
  [
    l.litteral,
    'Ce sont les mots lus un par un. Une locution est figée : on la comprend en bloc, pas mot à mot.',
  ] as const,
  ...autres.map((x) => [x.sens, `Ce sens est celui de « ${x.forme} », une autre locution.`] as const),
];

function locutionsDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const l = rng.pick(LOCUTIONS);
      return qcm(rng, l.sens, piegesLocution(l, autresSens(rng, l, 1)), {
        prompt: `Choisis le sens de la locution « ${l.forme} ».`,
        hint: 'Une locution ne se comprend pas mot à mot.',
        etapes: [
          'Lis la locution en entier, sans séparer les mots.',
          `Imagine une situation : « ${l.phrase} »`,
          'Écarte le sens que tu obtiens en lisant les mots un par un.',
        ],
      });
    }
    case 2: {
      const l = rng.pick(LOCUTIONS);
      return qcm(rng, l.sens, piegesLocution(l, autresSens(rng, l, 2)), {
        prompt: `Lis la phrase : « ${l.phrase} » Choisis le sens de la locution « ${l.forme} ».`,
        hint: 'Regarde ce que fait le personnage dans la phrase.',
        etapes: [
          'Lis la phrase en entier.',
          'Demande-toi ce qui se passe vraiment, sans lire les mots un par un.',
          'Choisis le sens qui va avec la situation.',
        ],
      });
    }
    case 3: {
      const l = rng.pick(LOCUTIONS.filter((x) => x.forme !== 'donner un coup de main'));
      return saisie(motSeul(l.trou.mot), [], {
        prompt: `Écris le mot qui manque dans la locution : « ${l.trou.avant}… ${l.trou.apres} »`,
        hint: 'La locution est figée : pense à l’expression que tu as déjà entendue.',
        etapes: [
          'Lis la phrase et repère ce qu’elle veut dire.',
          'Cherche la locution qui a ce sens.',
          'Écris le mot qui manque dans cette locution.',
        ],
      });
    }
    case 4: {
      const choisis = pickN(rng, GLISSEMENTS, 5);
      return relier(
        rng,
        choisis.map((g) => ({ gauche: g.mot, droite: g.ancien, cle: g.mot, resume: g.ancien })),
        {
          prompt: 'Autrefois, ces mots avaient un autre sens. Relie chaque mot à son sens d’autrefois.',
          figure: aRelier(choisis.map((g) => g.mot)),
          hint: 'Le sens d’autrefois est souvent plus fort ou plus concret que celui d’aujourd’hui.',
          etapes: [
            'Pense au sens que tu connais pour chaque mot.',
            'Cherche pour chacun un sens plus ancien, plus fort ou différent.',
            'Relie d’abord les mots que tu reconnais.',
          ],
        },
      );
    }
    default: {
      const g = rng.pick(GLISSEMENTS);
      const autres = pickN(
        rng,
        GLISSEMENTS.filter((x) => x.mot !== g.mot),
        2,
      );
      return qcm(
        rng,
        g.ancien,
        [
          [
            g.actuel,
            'C’est le sens d’aujourd’hui. Le texte est ancien : l’indice dans la phrase montre un sens d’autrefois.',
          ],
          ...autres.map(
            (x) => [x.ancien, `C’est l’ancien sens de « ${x.mot} », un autre mot.`] as readonly [string, string],
          ),
        ],
        {
          prompt: `Lis ce texte ancien : « ${g.phraseAncienne} » Quel est le sens du mot « ${g.mot} » ?`,
          hint: 'Cherche dans la phrase l’indice qui ne va pas avec le sens d’aujourd’hui.',
          etapes: [
            'Lis la phrase et repère les autres mots qui entourent le mot.',
            `Compare avec le sens d’aujourd’hui : ${g.actuel}.`,
            'Choisis le sens qui va avec la situation décrite.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 3. Composition des mots ─────────────────────────

const EXEMPLES: Readonly<Record<string, string>> = {
  'chrono-': 'chronomètre',
  'hydro-': 'hydroélectrique',
  'aéro-': 'aéroport',
  'géo-': 'géologie',
  'photo-': 'photocopie',
  'bio-': 'biologie',
  'méga-': 'mégaoctet',
};
/** Un mot qui contient l’élément, différent du mot de la question (`sauf`) : l’exemple ne doit jamais être le mot demandé. */
const exemple = (e: Element, sauf = ''): string =>
  MOTS_SAVANTS.find((m) => m.mot !== sauf && (m.debut === e.forme || m.fin === e.forme))?.mot ??
  EXEMPLES[e.forme] ??
  '';

const premierSens = (e: Element) => at(e.sens, 0);
const sensAccepte = (e: Element) => motSeul(...e.sens);
const etapesElement = (e: Element) => [
  `Repère l’élément « ${e.forme} » : le tiret montre où se place le reste du mot.`,
  `Pense à un mot que tu connais et qui le contient, comme « ${exemple(e)} ».`,
  'Cherche ce que ces mots ont en commun.',
];

const SANS_AMBIGUITE = ELEMENTS.filter((e) => !['-graphe', '-scope'].includes(e.forme));

function compositionDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const e = rng.pick(ELEMENTS);
      const autres = pickN(
        rng,
        ELEMENTS.filter((x) => x.forme !== e.forme),
        2,
      );
      return qcm(
        rng,
        premierSens(e),
        autres.map((x) => [premierSens(x), `C’est le sens de « ${x.forme} », un autre élément.`] as const),
        {
          prompt: `Choisis le sens de l’élément « ${e.forme} ».`,
          hint: 'Cherche un mot connu qui contient cet élément.',
          etapes: etapesElement(e),
        },
      );
    }
    case 2: {
      const m = rng.pick(MOTS_SAVANTS);
      const cible = element(rng.pick([m.debut, m.fin]));
      const autre = element(cible.forme === m.debut ? m.fin : m.debut);
      const autres = pickN(
        rng,
        ELEMENTS.filter((x) => x.forme !== cible.forme && x.forme !== autre.forme),
        2,
      );
      return qcm(
        rng,
        premierSens(cible),
        [
          [premierSens(autre), `C’est le sens de « ${autre.forme} », l’autre élément du mot « ${m.mot} ».`],
          ...autres.map(
            (x) => [premierSens(x), `C’est le sens de « ${x.forme} », un élément d’un autre mot.`] as const,
          ),
        ],
        {
          prompt: `Dans le mot « ${m.mot} », que signifie l’élément « ${cible.forme} » ?`,
          hint: 'Sépare le mot en deux éléments, puis cherche le sens de chacun.',
          etapes: [
            `Sépare le mot : « ${m.debut} » et « ${m.fin} ».`,
            `Cherche le sens de « ${cible.forme} » dans un autre mot que tu connais, comme « ${exemple(cible, m.mot)} ».`,
            'Écarte le sens de l’autre élément.',
          ],
        },
      );
    }
    case 3: {
      const e = rng.pick(SANS_AMBIGUITE);
      return saisie(sensAccepte(e), [], {
        prompt: `Écris en un mot ce que signifie l’élément « ${e.forme} », comme dans « ${exemple(e)} ».`,
        hint: 'Cherche ce que les mots qui contiennent cet élément ont en commun.',
        etapes: etapesElement(e),
      });
    }
    case 4: {
      const choisis = pickN(
        rng,
        ELEMENTS.filter((e) => e.place === 'debut'),
        5,
      );
      return relier(
        rng,
        choisis.map((e) => ({ gauche: e.forme, droite: premierSens(e), cle: e.forme })),
        {
          prompt: 'Relie chaque élément à son sens.',
          figure: aRelier(choisis.map((e) => e.forme)),
          hint: 'Pense à un mot connu pour chaque élément.',
          etapes: [
            'Lis les cinq éléments, puis les cinq sens.',
            'Pour chaque élément, pense à un mot connu qui le contient.',
            'Relie d’abord ceux dont tu es sûr.',
          ],
        },
      );
    }
    default: {
      const m = rng.pick(MOTS_SAVANTS);
      const d = element(m.debut);
      const f = element(m.fin);
      const autreD = rng.pick(ELEMENTS.filter((x) => x.place === 'debut' && x.forme !== d.forme));
      const autreF = rng.pick(ELEMENTS.filter((x) => x.place === 'fin' && x.forme !== f.forme));
      const forme = (a: Element, b: Element) => `${premierSens(a)} + ${premierSens(b)}`;
      return qcm(
        rng,
        forme(d, f),
        [
          [
            forme(autreD, f),
            `« ${d.forme} » ne signifie pas « ${premierSens(autreD)} » : il signifie « ${premierSens(d)} ».`,
          ],
          [
            forme(d, autreF),
            `« ${f.forme} » ne signifie pas « ${premierSens(autreF)} » : il signifie « ${premierSens(f)} ».`,
          ],
          [
            forme(autreD, autreF),
            `Aucun des deux éléments ne correspond : cherche le sens de « ${d.forme} » et de « ${f.forme} ».`,
          ],
        ],
        {
          prompt: `Décompose le mot « ${m.mot} » : quels sont les sens de ses deux éléments ?`,
          hint: 'Sépare le mot en deux éléments et pense à un autre mot pour chacun.',
          etapes: [
            `Sépare le mot : « ${m.debut} » puis « ${m.fin} ».`,
            `Cherche le sens du premier élément avec un autre mot, comme « ${exemple(d, m.mot)} ».`,
            `Cherche le sens du second élément avec un autre mot, comme « ${exemple(f, m.mot)} ».`,
          ],
        },
      );
    }
  }
}

// ───────────────────────── 4. Degrés d'intensité ─────────────────────────

const NUANCES: Readonly<Record<string, readonly [string, string, string]>> = {
  colere: ['colère plus ou moins contenue', 'émotion violente', 'colère extrême où l’on ne se possède plus'],
  peur: [
    'inquiétude devant un danger possible',
    'peur brusque et violente',
    'frayeur extrême devant laquelle on est impuissant',
  ],
  froid: ['un peu froid', 'température bien inférieure à celle du corps', 'froid très vif qui pénètre'],
  beaute: ['agréable, sans atteindre la beauté', 'plaisir mêlé d’admiration', 'beauté somptueuse et éclatante'],
  tristesse: ['désappointement', 'vive tristesse', 'perte de tout espoir'],
};
const nuance = (s: Serie, i: number) => at(NUANCES[s.id] ?? ['', '', ''], i);
const rappel = (s: Serie) => `${s.mots.map((m, i) => `« ${m} » : ${nuance(s, i)}`).join(' ; ')}.`;
const degre = (s: Serie, i: number) => at(s.mots, i);

/** Phrases dont le mot attendu est bien le seul adapté : indices de degré dans chaque phrase. */
const etapesPhrase = [
  'Lis la phrase et repère l’indice de force (un peu, brusquement, hors de lui…).',
  'Classe les trois mots du plus doux au plus extrême.',
  'Choisis le mot qui correspond à l’indice.',
];

function intensiteDraft(rng: Rng, level: Level): QuestionDraft {
  const s = rng.pick(SERIES);
  const i = rng.int(0, 2);
  switch (level) {
    case 1: {
      const fort = rng.int(0, 1) === 1;
      const bon = fort ? 2 : 0;
      const faux = [0, 1, 2].filter((k) => k !== bon);
      return qcm(
        rng,
        degre(s, bon),
        faux.map(
          (k) =>
            [
              degre(s, k),
              `Dans la gradation ${s.mots.join(' → ')}, « ${degre(s, k)} » n’est pas le plus ${fort ? 'fort' : 'faible'}.`,
            ] as const,
        ),
        {
          prompt: `Choisis le mot le plus ${fort ? 'fort' : 'faible'} pour parler de ${s.theme}.`,
          hint: 'Classe d’abord les trois mots du plus doux au plus extrême.',
          etapes: [`Lis les trois mots : ils parlent tous de ${s.theme}.`, `Compare-les : ${rappel(s)}`],
        },
      );
    }
    case 2: {
      const p = at(s.phrases, i);
      return qcm(
        rng,
        degre(s, i),
        [0, 1, 2]
          .filter((k) => k !== i)
          .map((k) => [degre(s, k), `Ce mot signifie : ${nuance(s, k)}. La phrase décrit un autre degré.`] as const),
        {
          prompt: `Choisis le mot dont la force correspond à la phrase : « ${p.avant}… ${p.apres} »`,
          hint: 'Cherche dans la phrase l’indice de force : est-ce doux, vif ou extrême ?',
          etapes: [at(etapesPhrase, 0), `Classe les trois mots : ${rappel(s)}`, at(etapesPhrase, 2)],
        },
      );
    }
    case 3:
      return ordonnerDraft(rng, s.mots, {
        prompt: `Range ces mots qui parlent de ${s.theme}, du plus faible au plus fort.`,
        hint: 'Cherche d’abord le mot le plus doux, puis le plus extrême.',
        etapes: [`Lis les trois mots : ils parlent de ${s.theme}.`, `Compare-les : ${rappel(s)}`],
      });
    case 4: {
      const forme = rng.int(0, 2);
      if (forme === 0) {
        return saisie(
          motSeul(degre(s, 1)),
          [
            [degre(s, 0), 'Ce mot est déjà écrit au début de la gradation.'],
            [degre(s, 2), 'Ce mot est déjà écrit à la fin de la gradation.'],
          ],
          {
            prompt: 'Écris le mot qui manque au milieu de cette gradation, du plus faible au plus fort.',
            figure: texte([`${degre(s, 0)} → … → ${degre(s, 2)}`], 'La gradation'),
            hint: 'Le mot du milieu est plus fort que le premier, et moins fort que le dernier.',
            etapes: [
              `Lis les deux mots donnés : ils parlent de ${s.theme}.`,
              'Cherche un mot de même sujet, de force moyenne.',
              `Vérifie : ${rappel(s)}`,
            ],
          },
        );
      }
      const fort = forme === 1;
      const bon = fort ? 2 : 0;
      return saisie(
        motSeul(degre(s, bon)),
        [0, 1, 2]
          .filter((k) => k !== bon)
          .map((k) => [degre(s, k), `Ce mot est moins ${fort ? 'fort' : 'faible'} : ${nuance(s, k)}.`] as const),
        {
          prompt: `Écris le mot le plus ${fort ? 'fort' : 'faible'} de cette liste.`,
          figure: texte([rng.shuffle(s.mots).join(' · ')], 'Les mots'),
          hint: 'Classe les trois mots du plus doux au plus extrême.',
          etapes: [`Lis les trois mots : ils parlent de ${s.theme}.`, `Compare-les : ${rappel(s)}`],
        },
      );
    }
    default: {
      const [a, b] = pickN(rng, SERIES, 2) as [Serie, Serie];
      const lignes = rng.shuffle([
        ...pickN(rng, [0, 1, 2], 2).map((k) => ({ s: a, k })),
        ...pickN(rng, [0, 1, 2], 2).map((k) => ({ s: b, k })),
      ]);
      return aCompleter(
        lignes.map(({ s: serie, k }) =>
          segment(
            at(serie.phrases, k).avant,
            aChoisir('', serie.mots, degre(serie, k)).blank,
            at(serie.phrases, k).apres,
          ),
        ),
        {
          prompt: 'Lis les quatre phrases. Pour chacune, choisis le mot de la bonne force.',
          hint: 'Pour chaque phrase, cherche l’indice de force avant de choisir.',
          etapes: [
            'Lis la première phrase et repère l’indice de force.',
            'Classe les mots proposés du plus doux au plus extrême.',
            'Fais de même pour les trois autres phrases.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 5. Polysémie, homonymie, connotation ─────────────────────────

const RELATIONS = ['polysémie', 'homonymie', 'synonymie', 'antonymie'] as const;
const POURQUOI_RELATION: Readonly<Record<(typeof RELATIONS)[number], string>> = {
  polysémie: 'La polysémie, c’est un seul mot qui a plusieurs sens liés entre eux.',
  homonymie: 'L’homonymie, c’est deux mots différents qui se prononcent pareil, avec des sens totalement différents.',
  synonymie: 'Des synonymes ont un sens voisin : ce n’est pas le cas ici.',
  antonymie: 'Des antonymes ont des sens opposés : ce n’est pas le cas ici.',
};
const faussesRelations = (bonne: (typeof RELATIONS)[number]) =>
  RELATIONS.filter((r) => r !== bonne).map((r) => [r, POURQUOI_RELATION[r]] as const);

const motsDe = (f: { mots: readonly string[] }) => f.mots;
const abrege = (citation: string) => citation.replace(/\.$/, '');

function polysemieDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick(POLYSEMIQUES);
      const k = rng.int(0, 1);
      const utilise = at(p.sens, k);
      const autre = at(p.sens, 1 - k);
      const etranger = rng.pick(POLYSEMIQUES.filter((x) => x.mot !== p.mot));
      return qcm(
        rng,
        utilise.definition,
        [
          [autre.definition, `C’est un autre sens du mot « ${p.mot} » : ici, le contexte ne parle pas de cela.`],
          [at(etranger.sens, rng.int(0, 1)).definition, `Ce sens n’appartient pas au mot « ${p.mot} ».`],
        ],
        {
          prompt: `Dans la phrase « ${utilise.phrase} », que veut dire le mot « ${p.mot} » ?`,
          hint: 'Regarde les mots autour de « ' + p.mot + ' » : ils t’indiquent le sens.',
          etapes: [
            `Lis la phrase en entier : « ${utilise.phrase} »`,
            `Repère les mots qui entourent « ${p.mot} ».`,
            'Choisis le sens qui va avec ces mots.',
          ],
        },
      );
    }
    case 2: {
      const homonymie = rng.int(0, 1) === 1;
      if (homonymie) {
        const f = rng.pick(HOMONYMES);
        const [m1, m2] = pickN(rng, motsDe(f), 2) as [string, string];
        return qcm(rng, 'homonymie', faussesRelations('homonymie'), {
          prompt: `Les mots « ${m1} » et « ${m2} » se prononcent de la même façon, mais leur sens est totalement différent. Quelle relation les unit ?`,
          hint: 'Deux mots différents ou un seul mot qui a plusieurs sens ?',
          etapes: [
            'Compare la prononciation des deux mots.',
            'Compare leur sens : sont-ils liés, ou totalement différents ?',
            'Rappelle-toi : deux mots différents, même prononciation, sens différents.',
          ],
        });
      }
      const p = rng.pick(POLYSEMIQUES);
      return qcm(rng, 'polysémie', faussesRelations('polysémie'), {
        prompt: `Dans « ${at(p.sens, 0).phrase} » et dans « ${at(p.sens, 1).phrase} », le mot « ${p.mot} » n’a pas le même sens. Quelle relation unit ces deux emplois ?`,
        hint: 'Est-ce un seul mot ou deux mots différents ?',
        etapes: [
          `Observe le mot « ${p.mot} » dans les deux phrases : il s’écrit pareil.`,
          'Compare ses deux sens : ils ont un lien, comme une forme ou un usage.',
          'Rappelle-toi : un seul mot, plusieurs sens liés.',
        ],
      });
    }
    case 3: {
      const f = rng.pick(HOMONYMES);
      const ph = rng.pick(f.phrases);
      return saisie(
        motSeul(ph.mot),
        f.mots
          .map((m, i) => [m, `« ${m} » veut dire : ${abrege(faitVocabulaire4e(at(f.faits, i)).citation)}.`] as const)
          .filter(([m]) => m !== ph.mot),
        {
          prompt: `Écris le mot qui convient : « ${ph.avant}… ${ph.apres} »`,
          figure: texte([f.mots.join(' · ')], 'Ces mots se prononcent pareil'),
          hint: 'Cherche le sens du mot qui manque, puis le mot qui a ce sens.',
          etapes: [
            'Lis la phrase en entier.',
            'Demande-toi quel sens il faut pour le mot qui manque.',
            'Choisis dans la liste le mot qui a ce sens.',
          ],
        },
      );
    }
    case 4: {
      const pa = rng.pick(PAIRES);
      const defavorable = rng.int(0, 1) === 1;
      const mots = rng.shuffle([pa.positif, pa.negatif]);
      const bon = defavorable ? pa.negatif : pa.positif;
      const faux = defavorable ? pa.positif : pa.negatif;
      return saisie(
        motSeul(bon),
        [
          [
            faux,
            defavorable
              ? `« ${faux} » est un mot plutôt favorable ou neutre : il ne juge pas défavorablement.`
              : `« ${faux} » porte un jugement défavorable : c’est un mot péjoratif.`,
          ],
        ],
        {
          prompt: `${pa.situation} Écris celui des deux mots qui porte un jugement ${defavorable ? 'défavorable (péjoratif)' : 'favorable'}.`,
          figure: texte([mots.join(' · ')], 'Les deux mots'),
          hint: 'Les deux mots décrivent presque la même chose, mais l’un juge mieux que l’autre.',
          etapes: [
            'Lis la situation et les deux mots.',
            'Demande-toi lequel donne une bonne ou une mauvaise impression de la personne.',
            'Choisis celui qui correspond au jugement demandé.',
          ],
        },
      );
    }
    default: {
      const [a, b] = pickN(rng, PAIRES, 2) as [(typeof PAIRES)[number], (typeof PAIRES)[number]];
      const options = rng.shuffle([a.positif, a.negatif, b.positif, b.negatif]);
      const lignes = rng.shuffle([
        { p: a, favorable: true },
        { p: a, favorable: false },
        { p: b, favorable: true },
        { p: b, favorable: false },
      ]);
      return aCompleter(
        lignes.map(({ p, favorable }) =>
          segment(
            `${p.situation} Pour ${favorable ? 'le défendre, un ami dit' : 'le critiquer, un camarade dit'} : « Il est `,
            aChoisir('', options, favorable ? p.positif : p.negatif).blank,
            ' ! »',
          ),
        ),
        {
          prompt: 'Lis les quatre phrases. Choisis le mot qui convient à ce que veut dire la personne.',
          hint: 'Cherche d’abord de quelle situation on parle, puis si la personne approuve ou critique.',
          etapes: [
            'Lis la situation : elle indique le sujet de la phrase.',
            'Regarde si la personne veut défendre ou critiquer.',
            'Choisis le mot du bon sujet, favorable ou péjoratif.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 6. Figures de style ─────────────────────────

const NOMS_FIGURES = ['comparaison', 'métaphore', 'personnification'] as const;
const POURQUOI_FIGURE: Readonly<Record<Figure | 'aucune', string>> = {
  comparaison:
    'Une comparaison rapproche deux choses avec un outil (comme, tel, pareil à…). Cherche cet outil dans la phrase.',
  métaphore: 'Une métaphore rapproche deux choses sans outil de comparaison, souvent avec le verbe être.',
  personnification: 'Une personnification donne à une chose ou à un animal des gestes ou des sentiments humains.',
  aucune: 'Ici, les mots gardent leur sens propre : il n’y a pas de figure de style.',
};
const LIBELLE_FIGURE = { ...Object.fromEntries(NOMS_FIGURES.map((n) => [n, n])), aucune: 'aucune figure' } as Record<
  Figure | 'aucune',
  string
>;

const figuresDe = (...f: readonly (Figure | 'aucune')[]) => PHRASES_FIGURES.filter((p) => f.includes(p.figure));

const etapesFigure = (p: PhraseFigure): string[] => {
  switch (p.figure) {
    case 'comparaison':
      return [
        'Cherche d’abord un mot-outil de comparaison (comme, tel, aussi… que).',
        `Repère l’outil « ${p.outil} » : on compare « ${p.compare} » à « ${p.comparant} ».`,
      ];
    case 'métaphore':
      return [
        'Cherche d’abord un mot-outil de comparaison : il n’y en a pas ici.',
        `Remarque l’absence d’outil : on identifie « ${p.compare} » à « ${p.comparant} ». C’est une métaphore.`,
      ];
    case 'personnification':
      return [
        'Cherche d’abord un outil de comparaison : il n’y en a pas.',
        'Regarde le sujet : une chose fait un geste ou ressent un sentiment humain.',
      ];
    default:
      return [
        'Cherche un outil de comparaison : il n’y en a pas.',
        'Remarque que les mots gardent leur sens propre : pas de figure.',
      ];
  }
};

function figuresDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick(figuresDe(...NOMS_FIGURES));
      const bon = p.figure as Figure;
      return qcm(
        rng,
        bon,
        NOMS_FIGURES.filter((n) => n !== bon).map((n) => [n, POURQUOI_FIGURE[n]] as const),
        {
          prompt: `Choisis la figure de style de cette phrase : « ${p.texte} »`,
          hint: 'Cherche d’abord un outil de comparaison : comme, tel, pareil à…',
          etapes: etapesFigure(p),
        },
      );
    }
    case 2: {
      const p = rng.pick(PHRASES_FIGURES);
      const options = [...NOMS_FIGURES, 'aucune'] as const;
      return qcm(
        rng,
        LIBELLE_FIGURE[p.figure],
        options.filter((n) => n !== p.figure).map((n) => [LIBELLE_FIGURE[n], POURQUOI_FIGURE[n]] as const),
        {
          prompt: `Quelle figure de style trouves-tu dans cette phrase ? « ${p.texte} »`,
          hint: 'Il peut aussi ne pas y avoir de figure : les mots gardent alors leur sens propre.',
          etapes: etapesFigure(p),
        },
      );
    }
    case 3: {
      const p = rng.pick(figuresDe(...NOMS_FIGURES));
      const bon = p.figure as Figure;
      return saisie(
        motSeul(bon, `une ${bon}`, `la ${bon}`),
        NOMS_FIGURES.filter((n) => n !== bon).map((n) => [n, POURQUOI_FIGURE[n]] as const),
        {
          prompt: `Écris le nom de la figure de style de cette phrase : « ${p.texte} »`,
          hint: 'Cherche un petit mot-outil comme « comme » ou « tel », puis regarde qui fait l’action.',
          etapes: etapesFigure(p),
        },
      );
    }
    case 4: {
      const sources = figuresDe('comparaison', 'métaphore');
      const choisis: PhraseFigure[] = [];
      for (const p of rng.shuffle(sources)) {
        if (choisis.length < 5 && !choisis.some((c) => c.comparant === p.comparant)) choisis.push(p);
      }
      return relier(
        rng,
        choisis.map((p) => ({
          gauche: p.texte,
          droite: p.comparant ?? '',
          cle: p.compare ?? '',
        })),
        {
          prompt: 'Relie chaque phrase à ce à quoi l’on compare.',
          figure: aRelier(choisis.map((p) => p.texte)),
          hint: 'Repère ce qui est comparé, puis ce à quoi on le compare.',
          etapes: [
            'Dans chaque phrase, repère ce dont on parle.',
            'Cherche ensuite ce à quoi on le compare.',
            'Relie d’abord les phrases les plus claires.',
          ],
        },
      );
    }
    default: {
      const lignes = rng.shuffle([
        rng.pick(figuresDe('comparaison')),
        rng.pick(figuresDe('métaphore')),
        rng.pick(figuresDe('personnification')),
        rng.pick(figuresDe('aucune')),
      ]);
      const options = rng.shuffle(Object.values(LIBELLE_FIGURE));
      return aCompleter(
        lignes.map((p) => segment(`« ${p.texte} » : `, aChoisir('', options, LIBELLE_FIGURE[p.figure]).blank, '.')),
        {
          prompt: 'Lis les quatre phrases. Pour chacune, choisis la figure de style, ou « aucune figure ».',
          hint: 'Pour chaque phrase, cherche d’abord l’outil de comparaison, puis le sujet.',
          etapes: [
            'Cherche les phrases qui contiennent un outil de comparaison.',
            'Parmi les autres, repère celle où une chose agit comme une personne.',
            'Garde pour la métaphore celle où l’on dit « est », et pour « aucune figure » celle qui reste.',
          ],
        },
      );
    }
  }
}

export const F4_VOCABULAIRE: readonly Skill[] = [
  notion4e({
    id: 'f4-lexique-theatre-roman',
    title: 'Le lexique du théâtre et du roman',
    memo: [
      'Au théâtre, une **réplique** est ce que dit un personnage à son tour ; une **didascalie** dit aux acteurs comment jouer.',
      'Dans un roman, le **narrateur** raconte, l’**intrigue** relie les faits, la **péripétie** surprend et le **dénouement** conclut.',
    ],
    faits: faitsVocabulaire4e('v4-prog-lexique', ...TERMES.map((t) => t.faitId), 'v4-peripetie-grec'),
    sens: SENS_LEXIQUE_4E,
    generate: lexiqueDraft,
  }),
  notion4e({
    id: 'f4-locutions-glissements',
    title: 'Locutions et glissements de sens',
    memo: [
      'Une **locution** est un groupe de mots figé qui se comprend en bloc : « prendre la mouche » veut dire se fâcher.',
      'Un mot peut aussi changer de sens avec le temps : c’est un **glissement de sens**. « Formidable » faisait peur autrefois.',
    ],
    faits: [
      ...faitsVocabulaire4e('v4-prog-locutions', FAIT_LOCUTION),
      ...LOCUTIONS.map((l) => faitVocabulaire4e(l.faitId)),
      ...GLISSEMENTS.flatMap((g: Glissement) => [faitVocabulaire4e(g.faitAncien), faitVocabulaire4e(g.faitActuel)]),
    ],
    sens: SENS_LOCUTIONS_4E,
    generate: locutionsDraft,
  }),
  notion4e({
    id: 'f4-composition-mots',
    title: 'La composition des mots',
    memo: [
      'Beaucoup de mots sont formés de deux **éléments de composition** venus du grec : « télé- » (loin) + « -phone » (voix) = téléphone.',
      'Apprends le sens de ces éléments : ils t’aident à comprendre des mots nouveaux.',
    ],
    faits: [
      ...faitsVocabulaire4e('v4-prog-composition'),
      ...ELEMENTS.map((e) => faitVocabulaire4e(e.faitId)),
      ...faitsVocabulaire4e('v4-micro-grec'),
    ],
    sens: SENS_COMPOSITION_4E,
    generate: compositionDraft,
  }),
  notion4e({
    id: 'f4-degres-intensite',
    title: 'Les degrés d’intensité',
    memo: [
      'Des mots proches ne disent pas la même force : ils forment une **gradation**, du plus doux au plus fort.',
      'Exemple pour la colère : irritation, puis colère, puis fureur. Choisis le mot de la bonne **intensité**.',
    ],
    faits: [
      ...faitsVocabulaire4e('v4-prog-intensite'),
      ...SERIES.flatMap((s) => s.faits.map((f) => faitVocabulaire4e(f))),
    ],
    sens: SENS_INTENSITE_4E,
    generate: intensiteDraft,
  }),
  notion4e({
    id: 'f4-polysemie-homonymie-connotation',
    title: 'Polysémie, homonymie, connotation',
    memo: [
      'Un mot **polysémique** a plusieurs sens liés : « pile » est un tas ou un appareil électrique.',
      'Des **homonymes** se prononcent pareil avec un sens totalement différent : mer, mère, maire.',
      'La **connotation** est ce que le mot suggère en plus : « avare » juge, « économe » ne juge pas.',
    ],
    faits: [
      ...faitsVocabulaire4e('v4-prog-polysemie'),
      ...Object.values(FAITS_RELATIONS).map((id) => faitVocabulaire4e(id)),
      ...POLYSEMIQUES.flatMap((p) => p.sens.map((s) => faitVocabulaire4e(s.faitId))),
      ...HOMONYMES.flatMap((h) => h.faits.map((f) => faitVocabulaire4e(f))),
      ...PAIRES.flatMap((p) => p.faits.map((f) => faitVocabulaire4e(f))),
      ...faitsVocabulaire4e('v4-homonymie-grec'),
    ],
    sens: SENS_POLYSEMIE_4E,
    generate: polysemieDraft,
  }),
  notion4e({
    id: 'f4-figures-style',
    title: 'Comparaison, métaphore, personnification',
    memo: [
      'Une **comparaison** rapproche deux choses avec un outil : « comme », « tel »…',
      'Une **métaphore** les rapproche sans outil. Une **personnification** donne des gestes humains à une chose.',
    ],
    faits: [
      ...faitsVocabulaire4e('v4-prog-lexique'),
      ...Object.values(FAITS_FIGURES).map((id) => faitVocabulaire4e(id)),
      ...faitsVocabulaire4e('v4-metaphore-grec'),
    ],
    sens: SENS_FIGURES_4E,
    generate: figuresDraft,
  }),
];
