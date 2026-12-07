import type { Figure, Level, QuestionDraft, Sens, Skill, Trap } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import { shuffled, type Preuve } from './kit.ts';
import { PREUVES as P } from './occident-feodal-sources.ts';

/**
 * 5e, thème 2 « Société, Église et pouvoir politique dans l'occident féodal (XIe-XVe siècles) » (lot hi-5e-02, repassé
 * par rp-hi-5e-02). Chaque fait cite le programme du cycle 4 ou la ressource d'accompagnement Éduscol du thème ; les
 * textes à lire du niveau 5 sont écrits pour l'exercice. Chaque explication tient en 3 bulles qui disent quoi faire ;
 * la dernière donne la réponse en gras (docs/contenus/README.md §3).
 */
export const SOURCE = 'cycle4-2020';

const PROG = 'Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020), histoire, classe de cinquième';
const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de cinquième.';

interface Guide {
  /** Indice : met sur la voie sans donner la réponse. */
  readonly indice: string;
  /** Deux bulles d'explication ; la bulle « réponse » est ajoutée à la fin. */
  readonly etapes: readonly [string, string];
}

type Erreurs = readonly { readonly label: string; readonly why: string }[];

interface Fait extends Preuve, Guide {
  readonly q: string;
  readonly a: string;
  /** Erreurs typiques : les deux premières sont très différentes (niveau 1), toutes servent au niveau 2. */
  readonly wrong: Erreurs;
  /** Avant le trou, après le trou, réponses acceptées. */
  readonly gap: readonly [string, string, readonly string[]];
}

interface Libre extends Preuve, Guide {
  readonly q: string;
  readonly accepted: readonly string[];
  readonly traps: readonly { readonly text: string; readonly why: string }[];
}

interface DocQuestion extends Preuve, Guide {
  readonly q: string;
  readonly a: string;
  readonly wrong: Erreurs;
}

interface Notion {
  readonly id: string;
  readonly title: string;
  readonly memo: readonly string[];
  readonly sens: Sens;
  readonly faits: readonly Fait[];
  readonly paires3: readonly (readonly [string, string])[];
  readonly paires5: readonly (readonly [string, string])[];
  /** Repères datés, du plus ancien au plus récent : la date apparaît dans la correction. */
  readonly frise?: readonly (Preuve & { readonly label: string; readonly date: string })[];
  readonly libres: readonly Libre[];
  readonly docs: readonly {
    readonly title: string;
    readonly lines: readonly string[];
    readonly qs: readonly DocQuestion[];
  }[];
}

const steps = (g: Guide, answer: string) => [...g.etapes, `Retiens la réponse : **${answer}**.`];

const relier = (pairs: readonly (readonly [string, string])[]) =>
  `Relie : ${pairs.map(([a, b]) => `**${a} → ${b}**`).join(' ; ')}.`;

function match(rng: Rng, prompt: string, pairs: readonly (readonly [string, string])[]): QuestionDraft {
  const left = pairs.map((p) => p[0]);
  const right = shuffled(
    rng,
    pairs.map((p) => p[1]),
  );
  const half = Math.floor(pairs.length / 2);
  return {
    prompt,
    answer: { kind: 'match', left, right, pairs: pairs.map((p) => right.indexOf(p[1])) },
    hint: 'Commence par le mot que tu connais le mieux.',
    steps: [
      'Lis tous les mots. Commence par ceux que tu connais.',
      relier(pairs.slice(0, half)),
      relier(pairs.slice(half)),
    ],
    targetSeconds: 40,
  };
}

function ordre(rng: Rng, frise: NonNullable<Notion['frise']>): QuestionDraft {
  const labels = frise.map((r) => r.label);
  const items = shuffled(rng, labels);
  const ligne = (r: { label: string; date: string }) => `${r.label} (${r.date})`;
  const half = Math.ceil(frise.length / 2);
  return {
    prompt: 'Range ces repères du plus ancien au plus récent.',
    answer: { kind: 'order', items, correct: labels.map((o) => items.indexOf(o)) },
    hint: 'Compare d’abord les siècles, puis les années.',
    steps: [
      'Compare les siècles, puis les années.',
      `Place d’abord : ${frise.slice(0, half).map(ligne).join(' ; ')}.`,
      `Place ensuite : ${frise.slice(half).map(ligne).join(' ; ')}.`,
      `Retiens le premier repère : **${labels[0]}**.`,
    ],
    targetSeconds: 40,
  };
}

function written(prompt: string, l: Libre): QuestionDraft {
  const traps: Trap[] = l.traps.map((t) => ({ text: t.text, why: t.why }));
  return {
    prompt,
    answer: { kind: 'text', accepted: l.accepted },
    traps,
    hint: l.indice,
    steps: steps(l, l.accepted[0] ?? ''),
    targetSeconds: 30,
  };
}

function question(rng: Rng, n: Notion, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const f = rng.pick(n.faits);
      return {
        prompt: f.q,
        ...choice(rng, f.a, f.wrong.slice(0, 2)),
        hint: f.indice,
        steps: steps(f, f.a),
        targetSeconds: 20,
      };
    }
    case 2: {
      if (rng.int(0, 1) === 0) return match(rng, 'Associe chaque mot à ce qui lui correspond.', n.paires3);
      const f = rng.pick(n.faits);
      return {
        prompt: `Attention aux pièges ! ${f.q}`,
        ...choice(rng, f.a, f.wrong),
        hint: f.indice,
        steps: steps(f, f.a),
        targetSeconds: 25,
      };
    }
    case 3: {
      if (n.frise && rng.int(0, 1) === 0) return ordre(rng, n.frise);
      const f = rng.pick(n.faits);
      const [before, after, accepted] = f.gap;
      return {
        prompt: `Complète la phrase : « ${before}…${after} »`,
        answer: { kind: 'cloze', parts: [before, after], blanks: [{ mode: 'text', accepted }] },
        hint: f.indice,
        steps: steps(f, accepted[0] ?? ''),
        targetSeconds: 30,
      };
    }
    case 4: {
      if (rng.int(0, 1) === 0) return match(rng, 'Associe les cinq mots, sans aide.', n.paires5);
      const l = rng.pick(n.libres);
      return written(l.q, l);
    }
    default: {
      const d = rng.pick(n.docs);
      const dq = rng.pick(d.qs);
      const figure: Figure = { kind: 'document', title: d.title, lines: d.lines, credit: CREDIT };
      return {
        prompt: `Lis le texte, puis réponds. ${dq.q}`,
        figure,
        ...choice(rng, dq.a, dq.wrong),
        hint: dq.indice,
        steps: steps(dq, dq.a),
        targetSeconds: 60,
      };
    }
  }
}

/** Notion à 5 niveaux (grille de docs/contenus/README.md §1), version 2 : explications guidées et sens. */
function notion(n: Notion): Skill {
  const preuves: readonly Preuve[] = [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs), ...(n.frise ?? [])];
  const sources = [...new Set([SOURCE, ...preuves.flatMap((p) => (p.source ? [p.source] : [])), n.sens.source])];
  return {
    id: n.id,
    title: n.title,
    levels: 5,
    version: 2,
    lesson: { memo: n.memo, source: PROG, sources },
    sens: [n.sens],
    generate: (rng: Rng, level: Level): QuestionDraft => question(rng, n, level),
  };
}

// ——— Notion 1 : l'ordre seigneurial ———

const seigneurial: Notion = {
  id: 'h5-ordre-seigneurial',
  title: 'L’ordre seigneurial : la formation et la domination des campagnes',
  memo: [
    'Le **seigneur** possède la terre de sa **seigneurie** : il la confie aux paysans en **tenures** héréditaires ; il détient aussi la justice et les **banalités**.',
    'Ce pouvoir naît de la décomposition de l’autorité carolingienne, entamée dès la seconde moitié du IXe siècle : les **fiefs** sont accordés aux **vassaux**.',
    'Les paysans, ou **vilains**, négocient parfois une **charte de franchises** (Prisches, 1158) ; le **servage** est minoritaire ; les **défrichements** font doubler la population jusqu’à la **peste noire** (1347-1352) ; la **jacquerie** (1358) est une violente confrontation.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'Du XIe au XIVe siècle, la population européenne a doublé !',
    source: P.doublement.source,
    citation: P.doublement.quote,
  },
  faits: [
    {
      ...P.tenures,
      q: 'Comment appelle-t-on la terre que le seigneur confie, de façon héréditaire, à un paysan ?',
      a: 'une tenure',
      wrong: [
        { label: 'une commune', why: 'Une commune est une ville qui s’administre elle-même, pas une terre de paysan.' },
        { label: 'une paroisse', why: 'La paroisse est le cadre de vie religieux des paysans, pas une terre confiée.' },
        {
          label: 'un fief',
          why: 'Le fief (ou bénéfice) est accordé à un vassal, un guerrier ; la terre confiée au paysan est une tenure.',
        },
      ],
      gap: ['Le seigneur confie la terre aux paysans en ', ' héréditaires.', ['tenures', 'tenure']],
      indice: 'Ce mot désigne une terre, pas la personne qui la cultive.',
      etapes: [
        'Repère ce que le seigneur donne aux paysans : une terre.',
        'Rappelle-toi qu’elle se transmet aux enfants : on dit qu’elle est héréditaire.',
      ],
    },
    {
      ...P.servage,
      q: 'Au début de la période (vers le XIe siècle), quelle part des paysans est soumise au servage ?',
      a: 'une minorité',
      wrong: [
        {
          label: 'la totalité',
          why: 'La domination seigneuriale ne se réduit pas au servage : les serfs ne sont qu’une minorité.',
        },
        { label: 'aucun paysan', why: 'Le servage existe bien : il est minoritaire, puis en voie d’extinction.' },
        {
          label: 'la grande majorité',
          why: 'C’est le piège classique : la plupart des paysans sont des vilains, pas des serfs.',
        },
      ],
      gap: [
        'Au début de la période (vers le XIe siècle), seule une ',
        ' des paysans est soumise au servage.',
        ['minorité', 'minorite', 'petite partie'],
      ],
      indice: 'Le programme précise que le servage n’était pas la situation générale.',
      etapes: [
        'Repère l’époque demandée : le début de la période, vers le XIe siècle.',
        'Rappelle-toi que le servage est peu répandu au début, puis qu’il s’éteint peu à peu.',
      ],
    },
    {
      ...P.tenures,
      q: 'En quoi consiste le double pouvoir du seigneur ?',
      a: 'il possède la terre et détient le pouvoir sur les hommes',
      wrong: [
        {
          label: 'il est élu par les paysans',
          why: 'Le seigneur n’est pas élu : son pouvoir vient de la terre et de la décomposition de l’autorité carolingienne.',
        },
        {
          label: 'il obéit au maire de la commune',
          why: 'La commune est une ville ; dans la seigneurie, c’est le seigneur qui commande.',
        },
        {
          label: 'il prie pour les paysans mais ne possède rien',
          why: 'Même un seigneur religieux possède des terres : l’Église est riche en terres.',
        },
      ],
      gap: [
        'Le seigneur est à la fois le possesseur de la ',
        ', confiée aux paysans, et le détenteur du pouvoir.',
        ['terre'],
      ],
      indice: 'Il y a deux pouvoirs : l’un sur une chose, l’autre sur des personnes.',
      etapes: [
        'Repère les deux éléments cités : la terre et les hommes.',
        'Rappelle-toi que le seigneur possède la terre et qu’il détient aussi la justice et les banalités.',
      ],
    },
    {
      ...P.carolingien,
      q: 'De quoi naît le pouvoir des seigneurs, à partir de la seconde moitié du IXe siècle ?',
      a: 'de la décomposition de l’autorité carolingienne',
      wrong: [
        {
          label: 'de la prise de Bagdad par les Mongols',
          why: 'La prise de Bagdad (1258) concerne le monde musulman, et elle est bien plus tardive.',
        },
        {
          label: 'de la peste noire',
          why: 'La peste noire date de 1347-1352 : elle vient bien après la formation des seigneuries.',
        },
        {
          label: 'de la naissance des communes',
          why: 'Les communes naissent dans les villes à partir du XIIe siècle, après la formation des seigneuries.',
        },
      ],
      gap: [
        'Le pouvoir des seigneurs naît de la décomposition de l’autorité ',
        ', qui commence dans la seconde moitié du IXe siècle.',
        ['carolingienne'],
      ],
      indice: 'Cherche l’autorité qui existait avant les seigneurs : celle des rois francs.',
      etapes: [
        'Repère la date : la seconde moitié du IXe siècle.',
        'Rappelle-toi qu’alors l’autorité carolingienne se décompose, ce qui laisse le pouvoir aux seigneurs.',
      ],
    },
    {
      ...P.defrichements,
      q: 'Comment les paysans gagnent-ils de nouvelles terres à cultiver ?',
      a: 'par des défrichements et l’assèchement des marais',
      wrong: [
        {
          label: 'en construisant des usines',
          why: 'Les usines appartiennent à l’âge industriel, au XIXe siècle, pas au Moyen Âge.',
        },
        {
          label: 'en abandonnant les villages',
          why: 'Au contraire, la population augmente et les espaces cultivés s’étendent autour des villages.',
        },
        {
          label: 'en recevant des terres du calife',
          why: 'Le calife gouverne le monde musulman ; les terres nouvelles sont gagnées sur place, par défrichement.',
        },
      ],
      gap: [
        'On gagne de nouvelles terres par des ',
        ' et l’assèchement des marais.',
        ['défrichements', 'defrichements'],
      ],
      indice: 'Pense à ce qu’on fait d’une forêt ou d’un marais pour y cultiver.',
      etapes: [
        'Repère le but : avoir plus de terres à cultiver pour nourrir plus d’habitants.',
        'Retiens deux moyens : enlever les arbres et les buissons, puis assécher les marais.',
      ],
    },
    {
      ...P.chartesPaysans,
      q: 'Quel document fixe les droits et les obligations des paysans face au seigneur ?',
      a: 'une charte de franchises',
      wrong: [
        {
          label: 'un traité de paix',
          why: 'Un traité est un accord entre souverains, pas entre un seigneur et ses paysans.',
        },
        { label: 'une tenure', why: 'La tenure est la terre confiée au paysan, pas un document qui fixe ses droits.' },
        {
          label: 'une banalité',
          why: 'Une banalité est une obligation imposée par le seigneur, pas un accord négocié par les paysans.',
        },
      ],
      gap: [
        'Les paysans négocient parfois des chartes de ',
        ' qui fixent leurs droits et obligations.',
        ['franchises', 'franchise'],
      ],
      indice: 'Ce document est écrit : il garde la trace d’un accord.',
      etapes: [
        'Repère qui négocie : les paysans, face à leur seigneur.',
        'Rappelle-toi que cet accord fixe par écrit des droits et des obligations.',
      ],
    },
    {
      ...P.prisches,
      q: 'Quelle charte de franchises, accordée en 1158, est la plus célèbre ?',
      a: 'celle de Prisches',
      wrong: [
        { label: 'celle de Verdun', why: 'Verdun est le traité de 843 qui partage l’empire carolingien.' },
        { label: 'celle de Bouvines', why: 'Bouvines est une bataille, en 1214, sous Philippe Auguste.' },
        { label: 'celle de Saint-Denis', why: 'Saint-Denis est une abbaye, nécropole des rois de France.' },
      ],
      gap: ['La charte de franchises la plus célèbre est celle de ', ', en 1158.', ['Prisches']],
      indice: 'Cherche une charte du XIIe siècle, venue du Nord de la France.',
      etapes: [
        'Repère l’année : 1158, au XIIe siècle.',
        'Rappelle-toi que la charte la plus célèbre porte le nom d’une localité du Nord.',
      ],
    },
    {
      ...P.peste,
      q: 'Quel événement brise la croissance de la population en 1347-1352 ?',
      a: 'la peste noire',
      wrong: [
        { label: 'la bataille de Bouvines', why: 'Bouvines est une bataille de 1214, qui renforce le pouvoir du roi.' },
        { label: 'la jacquerie', why: 'La jacquerie est une violente confrontation de 1358, après l’épidémie.' },
        { label: 'les défrichements', why: 'Les défrichements font au contraire augmenter les terres cultivées.' },
      ],
      gap: ['De 1347 à 1352, la ', ' brise la croissance de la population.', ['peste noire', 'peste']],
      indice: 'Cherche une épidémie du XIVe siècle.',
      etapes: [
        'Repère les dates : de 1347 à 1352, au XIVe siècle.',
        'Rappelle-toi que cette épidémie brise la croissance de la population.',
      ],
    },
  ],
  paires3: [
    ['Le seigneur', 'Possède la terre et détient le pouvoir'],
    ['Le vilain', 'Paysan de la seigneurie'],
    ['La tenure', 'Terre confiée de façon héréditaire à un paysan'],
  ],
  paires5: [
    ['Les défrichements', 'Gagner de nouvelles terres à cultiver'],
    ['La charte de franchises', 'Fixe les droits et obligations des paysans'],
    ['Le servage', 'Minoritaire, puis en voie d’extinction'],
    ['La peste noire', 'Brise la croissance de la population (1347-1352)'],
    ['La jacquerie', 'Violente confrontation de 1358'],
  ],
  frise: [
    {
      ...P.carolingien,
      label: 'Début de la décomposition de l’autorité carolingienne',
      date: 'seconde moitié du IXe siècle',
    },
    { ...P.prisches, label: 'Charte de franchises de Prisches', date: '1158' },
    { ...P.peste, label: 'Peste noire', date: '1347-1352' },
    { ...P.jacquerie, label: 'Jacquerie', date: '1358' },
  ],
  libres: [
    {
      ...P.vilains,
      q: 'Comment appelle-t-on les paysans du territoire d’une seigneurie ? (un mot)',
      accepted: ['vilains', 'les vilains', 'vilain', 'un vilain', 'manants', 'les manants'],
      traps: [
        {
          text: 'serfs',
          why: 'Le servage ne concerne qu’une minorité : le mot qui désigne les paysans de la seigneurie est « vilains ».',
        },
        {
          text: 'vassaux',
          why: 'Les vassaux reçoivent des bénéfices de leur seigneur : ce sont des guerriers, pas les paysans.',
        },
      ],
      indice: 'Pense aux habitants qui travaillent la terre du seigneur.',
      etapes: [
        'Repère qui est visé : les paysans, et non le seigneur.',
        'Rappelle-toi que le seigneur, laïc ou religieux, les domine directement sur son territoire.',
      ],
    },
    {
      ...P.tenures,
      q: 'Quel nom porte la terre confiée de façon héréditaire à un paysan par le seigneur ? (un mot)',
      accepted: ['tenure', 'une tenure', 'la tenure', 'tenures'],
      traps: [
        { text: 'fief', why: 'Le fief (ou bénéfice) est accordé à un vassal, pas à un paysan.' },
        {
          text: 'seigneurie',
          why: 'La seigneurie est tout le territoire du seigneur ; la part confiée au paysan est la tenure.',
        },
      ],
      indice: 'Pense au mot qui désigne une terre transmise aux enfants.',
      etapes: [
        'Repère ce que le seigneur confie au paysan : une terre.',
        'Rappelle-toi qu’elle est héréditaire : le paysan la transmet à ses enfants.',
      ],
    },
    {
      ...P.prisches,
      q: 'En quelle année est accordée la charte de franchises de Prisches ?',
      accepted: ['1158', 'en 1158'],
      traps: [
        { text: '1358', why: '1358 est l’année de la jacquerie, deux siècles plus tard.' },
        { text: '1214', why: '1214 est l’année de la bataille de Bouvines.' },
      ],
      indice: 'Cette charte date du XIIe siècle.',
      etapes: [
        'Repère la charte : celle de Prisches, dans le Nord.',
        'Rappelle-toi que la plus célèbre des chartes de franchises date de cette année-là.',
      ],
    },
    {
      ...P.peste,
      q: 'Quelle épidémie brise la croissance de la population en 1347-1352 ? (deux mots)',
      accepted: ['peste noire', 'la peste noire', 'la peste', 'peste'],
      traps: [
        { text: 'jacquerie', why: 'La jacquerie (1358) est une violente confrontation, pas une épidémie.' },
        {
          text: 'guerre de Cent Ans',
          why: 'La guerre de Cent Ans (1337-1453) est une guerre, pas une épidémie.',
        },
      ],
      indice: 'Cherche une maladie qui frappe l’Europe au XIVe siècle.',
      etapes: [
        'Repère les dates : de 1347 à 1352.',
        'Rappelle-toi que cette épidémie brise la croissance de la population.',
      ],
    },
  ],
  docs: [
    {
      title: 'Une seigneurie au XIIe siècle',
      lines: [
        'Le seigneur, laïc ou religieux, domine les paysans de sa seigneurie.',
        'Il possède la terre : il la confie aux paysans en tenures, qu’ils transmettent à leurs enfants.',
        'Il détient aussi le pouvoir : il rend la justice et impose les banalités.',
        'Les paysans, appelés vilains, défrichent les bois pour cultiver de nouvelles terres.',
        'En négociant une charte de franchises, ils font fixer par écrit leurs droits et leurs obligations.',
      ],
      qs: [
        {
          ...P.tenures,
          q: 'D’après le texte, à qui appartient la terre de la seigneurie ?',
          a: 'au seigneur',
          wrong: [
            {
              label: 'aux paysans',
              why: 'Ligne 2 : le seigneur possède la terre ; il la confie seulement aux paysans.',
            },
            { label: 'au roi', why: 'Le texte ne parle pas du roi : c’est le seigneur qui possède la terre.' },
          ],
          indice: 'Relis la ligne 2.',
          etapes: [
            'Relis la ligne 2 : cherche qui possède la terre.',
            'Remarque que le seigneur la confie aux paysans en tenures.',
          ],
        },
        {
          ...P.doublePouvoir,
          q: 'Quels sont, d’après les lignes 2 et 3, les deux pouvoirs du seigneur ?',
          a: 'il possède la terre et il commande les hommes',
          wrong: [
            {
              label: 'il fabrique des objets et il les vend',
              why: 'Le texte ne parle pas d’artisanat : relis les lignes 2 et 3.',
            },
            {
              label: 'il étudie le droit à l’université',
              why: 'Le texte présente un seigneur qui possède la terre et rend la justice, pas un étudiant.',
            },
          ],
          indice: 'Relis les lignes 2 et 3.',
          etapes: [
            'Relis la ligne 2, puis la ligne 3 : cherche ce que le seigneur possède et ce qu’il détient.',
            'Remarque qu’il possède la terre et qu’il détient aussi la justice et les banalités.',
          ],
        },
        {
          ...P.chartesPaysans,
          q: 'Qu’obtiennent les paysans grâce à la charte de franchises ?',
          a: 'que leurs droits et obligations soient fixés',
          wrong: [
            {
              label: 'la fin de toutes leurs obligations',
              why: 'La charte fixe les obligations ; elle ne les supprime pas (ligne 5).',
            },
            { label: 'la propriété de toute la seigneurie', why: 'La terre reste au seigneur : relis la ligne 2.' },
          ],
          indice: 'Relis la ligne 5.',
          etapes: [
            'Relis la ligne 5 : cherche ce que fixe la charte de franchises.',
            'Remarque que les paysans font fixer par écrit leurs droits et leurs obligations.',
          ],
        },
      ],
    },
    {
      title: 'Des campagnes qui changent (XIe-XIVe siècles)',
      lines: [
        'Du XIe au XIVe siècle, la population européenne double.',
        'Pour la nourrir, on défriche les forêts et on assèche les marais.',
        'Le cheval, les céréales de printemps et le moulin aident les paysans.',
        'Des noms de lieux comme Villeneuve ou Les Essarts gardent la trace de ces terres nouvelles.',
        'Au milieu du XIVe siècle, la peste noire brise cette croissance.',
      ],
      qs: [
        {
          ...P.doublement,
          q: 'Que devient la population européenne du XIe au XIVe siècle ?',
          a: 'elle double',
          wrong: [
            { label: 'elle diminue de moitié', why: 'Ligne 1 : la population double, elle ne diminue pas.' },
            { label: 'elle reste la même', why: 'Ligne 1 : la population double ; le Moyen Âge n’est pas immobile.' },
          ],
          indice: 'Relis la ligne 1.',
          etapes: [
            'Relis la ligne 1 : cherche ce qui arrive à la population du XIe au XIVe siècle.',
            'Remarque que la population européenne double.',
          ],
        },
        {
          ...P.toponymie,
          q: 'Que montrent des noms de lieux comme Villeneuve ou Les Essarts ?',
          a: 'l’extension des terres cultivées',
          wrong: [
            {
              label: 'les batailles de la guerre de Cent Ans',
              why: 'Ligne 4 : ces noms gardent la trace des terres nouvelles, pas de batailles.',
            },
            {
              label: 'le recul des cultures',
              why: 'Au contraire, ces noms témoignent de terres nouvellement mises en culture.',
            },
          ],
          indice: 'Relis la ligne 4.',
          etapes: [
            'Relis la ligne 4 : cherche ce que montrent les noms Villeneuve et Les Essarts.',
            'Remarque que ces noms gardent la trace des terres nouvelles, mises en culture.',
          ],
        },
        {
          ...P.innovations,
          q: 'Selon le texte, quelles innovations aident les paysans ?',
          a: 'le cheval, les céréales de printemps et le moulin',
          wrong: [
            {
              label: 'la machine à vapeur et le charbon',
              why: 'La machine à vapeur appartient à l’âge industriel, au XIXe siècle.',
            },
            {
              label: 'les engrais chimiques et le tracteur',
              why: 'Ces techniques ne figurent pas dans le texte (ligne 3).',
            },
          ],
          indice: 'Relis la ligne 3.',
          etapes: [
            'Relis la ligne 3 : cherche ce qui aide les paysans.',
            'Remarque trois innovations : le cheval, les céréales de printemps et le moulin.',
          ],
        },
      ],
    },
  ],
};

// ——— Notion 2 : la société urbaine ———

const urbaine: Notion = {
  id: 'h5-societe-urbaine',
  title: 'L’émergence d’une nouvelle société urbaine',
  memo: [
    'Le mouvement urbain s’amorce surtout au XIIe siècle : il s’explique par l’essor du commerce, des centres religieux, des **universités** et des lieux de pouvoir.',
    'Le plus souvent, la ville négocie avec le seigneur une **charte de franchises** ; parfois, elle devient une **commune** où s’affirme la **bourgeoisie** commerçante.',
    'De nouveaux modes de vie naissent : les **corporations** de boulangers et de bouchers ; l’abbaye de Saint-Denis tire des profits d’une **foire** ; à la fin du Moyen Âge, environ 20 % des Européens vivent en ville.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'Ton nom de famille s’est généralisé dès le XIIe siècle, quand les habitants sont devenus plus nombreux.',
    source: P.nomFamille.source,
    citation: P.nomFamille.quote,
  },
  faits: [
    {
      ...P.mouvementUrbain,
      q: 'À partir de quel siècle le mouvement urbain s’amorce-t-il principalement ?',
      a: 'le XIIe siècle',
      wrong: [
        {
          label: 'le VIe siècle',
          why: 'Le VIe siècle est celui de Justinien, bien avant l’essor des villes féodales.',
        },
        { label: 'le XIXe siècle', why: 'Le XIXe siècle est celui de l’âge industriel.' },
        {
          label: 'le XVe siècle',
          why: 'Au XVe siècle, à la fin du Moyen Âge, les villes ont déjà grandi : le mouvement a commencé au XIIe.',
        },
      ],
      gap: ['Le mouvement urbain s’amorce principalement au ', ' siècle.', ['XIIe', '12e', 'douzième', 'XII']],
      indice: 'Cherche dans le programme le siècle où les villes commencent à croître.',
      etapes: [
        'Repère le mot clé : le mouvement urbain est la croissance des villes.',
        'Rappelle-toi que le programme date son début principalement du XIIe siècle.',
      ],
    },
    {
      ...P.commune,
      q: 'Comment appelle-t-on une ville qui s’administre elle-même ?',
      a: 'une commune',
      wrong: [
        { label: 'une paroisse', why: 'La paroisse est un cadre religieux, celui de la vie des fidèles.' },
        { label: 'une tenure', why: 'La tenure est la terre confiée à un paysan par le seigneur.' },
        {
          label: 'une seigneurie',
          why: 'La seigneurie est le territoire dominé par un seigneur, pas une ville libre.',
        },
      ],
      gap: ['Une ville qui s’administre elle-même est une ', '.', ['commune']],
      indice: 'Cherche le mot du cours qui désigne une ville autonome.',
      etapes: [
        'Repère l’idée clé : la ville s’administre elle-même.',
        'Rappelle-toi que, parfois, la ville devient une commune qui s’administre elle-même.',
      ],
    },
    {
      ...P.commune,
      q: 'Quel groupe social s’affirme dans les communes ?',
      a: 'la bourgeoisie commerçante',
      wrong: [
        { label: 'les vilains', why: 'Les vilains sont les paysans de la seigneurie, à la campagne.' },
        { label: 'les moines', why: 'Les moines sont des religieux ; la bourgeoisie est un groupe de marchands.' },
        { label: 'les serfs', why: 'Les serfs, peu nombreux, vivent à la campagne sous la domination du seigneur.' },
      ],
      gap: ['Dans la commune s’affirme le groupe social de la ', ' commerçante.', ['bourgeoisie']],
      indice: 'Cherche un groupe de marchands, pas de seigneurs ni de paysans.',
      etapes: [
        'Repère le lieu : la commune, où les habitants s’administrent eux-mêmes.',
        'Rappelle-toi que s’y affirme le groupe social de la bourgeoisie commerçante.',
      ],
    },
    {
      ...P.corporations,
      q: 'Quelle nouveauté accompagne la consommation de pain frais en ville ?',
      a: 'la naissance de la corporation des boulangers',
      wrong: [
        { label: 'la naissance des usines', why: 'Les usines appartiennent à l’âge industriel, au XIXe siècle.' },
        { label: 'la fin du commerce', why: 'Au contraire, le commerce et l’économie marchande se développent.' },
        { label: 'l’apparition des tenures', why: 'Les tenures sont des terres de paysans, à la campagne.' },
      ],
      gap: [
        'La consommation de pain frais accompagne la naissance de la ',
        ' des boulangers.',
        ['corporation', 'guilde'],
      ],
      indice: 'Pense à un groupe réuni par un même métier.',
      etapes: [
        'Repère le métier cité : boulanger, qui fait du pain frais.',
        'Rappelle-toi qu’un métier se regroupe en corporation, comme celle des boulangers.',
      ],
    },
    {
      ...P.libertes,
      q: 'Le plus souvent, comment les villes obtiennent-elles leurs libertés ?',
      a: 'en les négociant avec le seigneur',
      wrong: [
        {
          label: 'par une révolte victorieuse',
          why: 'Les révoltes urbaines existent, mais le plus souvent les libertés sont négociées avec le seigneur.',
        },
        {
          label: 'par une décision du pape',
          why: 'Le pape dirige l’Église ; ce sont les seigneurs qui négocient les chartes avec les villes.',
        },
        { label: 'grâce au calife de Bagdad', why: 'Le calife gouverne le monde musulman, pas les villes d’Occident.' },
      ],
      gap: [
        'Les libertés des villes sont le plus souvent ',
        ' avec le seigneur.',
        ['négociées', 'negociees', 'discutées', 'discutees'],
      ],
      indice: 'Cherche le verbe qui décrit un accord discuté entre les habitants et le seigneur.',
      etapes: [
        'Repère l’acteur : le seigneur, qui domine la ville.',
        'Rappelle-toi que les villes négocient avec lui des chartes de franchises.',
      ],
    },
    {
      ...P.urbains,
      q: 'À la fin du Moyen Âge, quelle part de la population européenne vit en ville ?',
      a: 'environ 20 %',
      wrong: [
        {
          label: 'environ 90 %',
          why: 'La grande majorité vit encore à la campagne : les campagnes restent la ressource principale.',
        },
        { label: 'environ 5 %', why: 'C’est trop peu : les villes croissent aux XIIe et XIIIe siècles.' },
        { label: 'environ 50 %', why: 'C’est trop : on estime que les urbains représentent 20 % de la population.' },
      ],
      gap: ['À la fin du Moyen Âge, les urbains représentent environ ', ' % de la population européenne.', ['20']],
      indice: 'Pense à une petite partie de la population : la plupart des Européens vivent à la campagne.',
      etapes: [
        'Repère l’époque : la fin du Moyen Âge.',
        'Rappelle-toi qu’on estime à 20 % la part des urbains dans la population européenne.',
      ],
    },
    {
      ...P.regions,
      q: 'Dans quelles régions les citadins sont-ils surtout regroupés ?',
      a: 'en Italie du Nord, en Flandre, le long du Rhin et en France',
      wrong: [
        {
          label: 'en Scandinavie et en Russie',
          why: 'Ces régions ne font pas partie des grands foyers urbains cités.',
        },
        {
          label: 'en Syrie et en Égypte',
          why: 'Ces régions appartiennent au monde musulman, hors de l’Occident féodal.',
        },
        { label: 'en Islande et en Irlande', why: 'Ces îles ne font pas partie des grands foyers urbains cités.' },
      ],
      gap: [
        'Les urbains sont regroupés surtout en Italie du Nord, en ',
        ', dans l’axe rhénan (le long du Rhin) et dans le royaume de France.',
        ['Flandre', 'Flandres'],
      ],
      indice: 'La bonne réponse cite plusieurs régions, dont une partie du royaume de France.',
      etapes: [
        'Repère qu’il faut citer plusieurs régions, pas une seule.',
        'Rappelle-toi : Italie du Nord, Flandre, axe rhénan (le long du Rhin) et royaume de France.',
      ],
    },
    {
      ...P.causes,
      q: 'Parmi ces éléments, lequel est une cause de l’essor des villes ?',
      a: 'l’essor du commerce',
      wrong: [
        { label: 'la peste noire', why: 'La peste noire (1347-1352) brise la croissance de la population.' },
        { label: 'la jacquerie', why: 'La jacquerie (1358) est une confrontation violente dans les campagnes.' },
        { label: 'le servage', why: 'Le servage concerne des paysans, à la campagne ; il recule.' },
      ],
      gap: [
        'L’urbanisation s’explique par l’essor du ',
        ', les centres religieux, les universités et les lieux de pouvoir.',
        ['commerce'],
      ],
      indice: 'Pense à ce qui fait venir des marchands dans un même lieu.',
      etapes: [
        'Repère le sens de la question : on cherche une cause, pas une conséquence.',
        'Rappelle-toi les causes : essor du commerce, centres religieux, universités et lieux de pouvoir.',
      ],
    },
  ],
  paires3: [
    ['La commune', 'Ville qui s’administre elle-même'],
    ['La corporation', 'Groupe des gens d’un même métier'],
    ['La bourgeoisie', 'Groupe social des marchands des villes'],
  ],
  paires5: [
    ['Le XIIe siècle', 'Le mouvement urbain s’amorce'],
    ['20 %', 'Part des urbains à la fin du Moyen Âge'],
    ['La charte de franchises', 'Libertés négociées avec le seigneur'],
    ['La foire', 'Grand marché qui procure des profits'],
    ['La Flandre', 'Région où se regroupent beaucoup d’urbains'],
  ],
  libres: [
    {
      ...P.commune,
      q: 'Quel nom porte une ville qui s’administre elle-même ? (un mot)',
      accepted: ['commune', 'une commune', 'la commune'],
      traps: [
        { text: 'seigneurie', why: 'La seigneurie est le territoire dominé par un seigneur.' },
        { text: 'paroisse', why: 'La paroisse est le cadre religieux de la vie des fidèles.' },
      ],
      indice: 'Ce mot s’applique à une ville autonome.',
      etapes: [
        'Repère l’idée clé : s’administrer soi-même.',
        'Rappelle-toi que la ville qui s’administre elle-même est une commune.',
      ],
    },
    {
      ...P.commune,
      q: 'Quel groupe social, formé de marchands, s’affirme dans les communes ? (un mot)',
      accepted: ['bourgeoisie', 'la bourgeoisie', 'bourgeois', 'les bourgeois'],
      traps: [
        { text: 'vilains', why: 'Les vilains sont les paysans de la seigneurie.' },
        { text: 'clergé', why: 'Le clergé réunit les hommes d’Église, pas les marchands.' },
      ],
      indice: 'Pense au groupe des habitants qui vivent du commerce.',
      etapes: [
        'Repère les deux indices : un groupe social, et des marchands.',
        'Rappelle-toi que, dans la commune, s’affirme la bourgeoisie commerçante.',
      ],
    },
    {
      ...P.corporations,
      q: 'Comment appelle-t-on le groupe qui réunit les boulangers, ou les bouchers, d’une ville ? (un mot)',
      accepted: ['corporation', 'une corporation', 'la corporation', 'corporations', 'guilde', 'une guilde'],
      traps: [
        { text: 'commune', why: 'La commune, c’est toute la ville qui s’administre elle-même, pas un métier.' },
        { text: 'paroisse', why: 'La paroisse est un cadre religieux, pas un groupe de métier.' },
      ],
      indice: 'Pense à un groupe de gens qui exercent le même métier.',
      etapes: [
        'Repère les deux métiers cités : boulanger et boucher.',
        'Rappelle-toi que ces métiers se regroupent en corporations dans les villes.',
      ],
    },
    {
      ...P.urbains,
      q: 'Quel pourcentage de la population européenne vit en ville à la fin du Moyen Âge ? (un nombre)',
      accepted: ['20', '20 %', '20%', 'environ 20', 'environ 20 %', 'environ 20%'],
      traps: [
        { text: '50', why: 'C’est trop : la majorité vit encore à la campagne.' },
        { text: '90', why: 'C’est presque l’inverse : la grande majorité vit à la campagne.' },
      ],
      indice: 'Ce nombre est inférieur à la moitié.',
      etapes: [
        'Repère l’époque : la fin du Moyen Âge.',
        'Rappelle-toi qu’on estime à 20 % la part des urbains dans la population européenne.',
      ],
    },
  ],
  docs: [
    {
      title: 'Une ville obtient ses libertés',
      lines: [
        'Au XIIe siècle, une ville marchande grandit autour de son marché.',
        'Parmi ses habitants, les bourgeois vivent surtout du commerce.',
        'Ils négocient avec le seigneur une charte de franchises qui fixe leurs libertés.',
        'Plus tard, la ville devient une commune : elle s’administre elle-même.',
        'Les boulangers et les bouchers s’organisent en corporations.',
      ],
      qs: [
        {
          ...P.libertes,
          q: 'Comment la ville obtient-elle ses libertés ?',
          a: 'en négociant une charte avec le seigneur',
          wrong: [
            {
              label: 'en chassant le seigneur par les armes',
              why: 'Ligne 3 : les bourgeois négocient avec le seigneur, ils ne le chassent pas.',
            },
            {
              label: 'en recevant un ordre du basileus',
              why: 'Le basileus règne à Constantinople ; le texte parle d’une négociation avec le seigneur.',
            },
          ],
          indice: 'Relis la ligne 3.',
          etapes: [
            'Relis la ligne 3 : cherche avec qui la ville discute.',
            'Remarque que les habitants négocient avec le seigneur une charte de franchises.',
          ],
        },
        {
          ...P.commune,
          q: 'Que signifie, d’après la ligne 4, devenir une commune ?',
          a: 's’administrer soi-même',
          wrong: [
            {
              label: 'appartenir au domaine royal',
              why: 'La ligne 4 ne parle pas du roi : la commune s’administre elle-même.',
            },
            {
              label: 'devenir une seigneurie d’Église',
              why: 'La ligne 4 décrit une ville qui s’administre elle-même, pas une terre d’Église.',
            },
          ],
          indice: 'Relis la ligne 4.',
          etapes: [
            'Relis la ligne 4 : cherche ce que devient la ville.',
            'Remarque qu’une commune s’administre elle-même.',
          ],
        },
        {
          ...P.commune,
          q: 'De quoi vivent surtout les bourgeois de cette ville ?',
          a: 'du commerce',
          wrong: [
            {
              label: 'de la culture de leurs tenures',
              why: 'Les tenures sont des terres de paysans ; relis la ligne 2.',
            },
            { label: 'de la guerre', why: 'Ligne 2 : les bourgeois vivent surtout du commerce.' },
          ],
          indice: 'Relis la ligne 2.',
          etapes: [
            'Relis la ligne 2 : cherche la ressource des bourgeois.',
            'Remarque qu’ils vivent surtout du commerce.',
          ],
        },
      ],
    },
    {
      title: 'Une foire près de Paris',
      lines: [
        'Au début du XIIe siècle, l’abbaye de Saint-Denis, près de Paris, contrôle une grande foire.',
        'Des marchands venus de loin y échangent leurs marchandises.',
        'L’abbaye tire de cette foire des profits importants.',
        'Les échanges avec l’Orient s’accroissent, grâce à des comptoirs (lieux de commerce installés au loin).',
        'Les villes grandissent et desserrent les liens de la domination féodale.',
      ],
      qs: [
        {
          ...P.foire,
          q: 'Qui contrôle la foire présentée dans le texte ?',
          a: 'l’abbaye de Saint-Denis',
          wrong: [
            { label: 'le roi d’Angleterre', why: 'Ligne 1 : c’est l’abbaye de Saint-Denis qui contrôle la foire.' },
            {
              label: 'les paysans de Prisches',
              why: 'Prisches est connue pour sa charte de 1158, pas pour cette foire.',
            },
          ],
          indice: 'Relis les lignes 1 et 3.',
          etapes: [
            'Relis la ligne 1 : cherche qui contrôle la foire.',
            'Remarque, à la ligne 3, que cette abbaye en tire des profits.',
          ],
        },
        {
          ...P.comptoirs,
          q: 'D’après la ligne 4, avec quelle région les échanges s’accroissent-ils ?',
          a: 'avec l’Orient',
          wrong: [
            { label: 'avec la Scandinavie', why: 'La ligne 4 parle de l’Orient, pas de la Scandinavie.' },
            {
              label: 'avec la Flandre',
              why: 'La Flandre est une région de citadins en Europe ; la ligne 4 parle de l’Orient.',
            },
          ],
          indice: 'Relis la ligne 4.',
          etapes: [
            'Relis la ligne 4 : cherche avec qui les échanges s’accroissent.',
            'Remarque que des comptoirs favorisent les échanges avec l’Orient.',
          ],
        },
        {
          ...P.villes,
          q: 'Quel effet la croissance des villes a-t-elle sur la domination féodale ?',
          a: 'elle desserre ses liens',
          wrong: [
            { label: 'elle la renforce', why: 'Ligne 5 : les villes desserrent les liens de la domination féodale.' },
            { label: 'elle n’a aucun effet', why: 'Ligne 5 : la croissance des villes desserre ces liens.' },
          ],
          indice: 'Relis la ligne 5.',
          etapes: [
            'Relis la ligne 5 : cherche l’effet de la croissance des villes.',
            'Remarque que les villes desserrent les liens de la domination féodale.',
          ],
        },
      ],
    },
  ],
};

// ——— Notion 3 : l'Église ———

const eglise: Notion = {
  id: 'h5-eglise-feodale',
  title: 'L’Église dans l’Occident féodal',
  memo: [
    'L’Église est riche en terres : sa richesse **foncière** la plonge dans le monde féodal ; la **paroisse** encadre la vie des paysans.',
    'Vers le XIe siècle, la **réforme grégorienne** la rend plus soudée ; elle lance la **paix de Dieu**, bénit la **chevalerie** et **sacre** les rois.',
    'Elle contrôle les **universités**, où l’on apprend le droit canon et le droit romain ; au XIIIe siècle naissent les **ordres mendiants** ; l’**abbé** Suger, conseiller de Louis VI, fait de Saint-Denis la **nécropole** des rois.',
  ],
  sens: {
    type: 'histoire',
    text: 'L’abbé Suger, conseiller du roi Louis VI, a été le constructeur de la basilique gothique de Saint-Denis.',
    source: P.suger.source,
    citation: P.suger.quote,
  },
  faits: [
    {
      ...P.immergee,
      q: 'Pourquoi dit-on que l’Église est plongée dans le monde féodal ?',
      a: 'par sa richesse en terres',
      wrong: [
        {
          label: 'parce qu’elle refuse de posséder des terres',
          why: 'C’est l’inverse : l’Église est riche en terres.',
        },
        {
          label: 'parce qu’elle élit les seigneurs',
          why: 'Les seigneurs ne sont pas élus ; l’Église possède elle-même des terres.',
        },
        {
          label: 'parce qu’elle dirige toutes les communes',
          why: 'Les communes s’administrent elles-mêmes ; l’Église est féodale par ses terres.',
        },
      ],
      gap: [
        'L’Église est plongée dans le monde féodal par sa richesse ',
        '.',
        ['foncière', 'fonciere', 'terrienne', 'en terres'],
      ],
      indice: 'Pense à ce que possèdent aussi les seigneurs laïcs.',
      etapes: [
        'Repère ce que possède l’Église, comme un seigneur : des terres.',
        'Rappelle-toi qu’il existe des seigneuries religieuses : cette richesse la plonge dans le monde féodal.',
      ],
    },
    {
      ...P.paroisse,
      q: 'Quel est le cadre de vie religieux des paysans ?',
      a: 'la paroisse',
      wrong: [
        { label: 'la commune', why: 'La commune est une ville qui s’administre elle-même.' },
        { label: 'l’université', why: 'L’université est un lieu d’étude du droit, en ville.' },
        { label: 'la corporation', why: 'La corporation regroupe les gens d’un même métier, en ville.' },
      ],
      gap: ['La ', ' est le cadre de vie religieux des paysans.', ['paroisse']],
      indice: 'Pense au territoire de l’église du village.',
      etapes: [
        'Repère le lieu de la vie religieuse des paysans : l’église du village.',
        'Rappelle-toi que l’Église y encadre la vie quotidienne des fidèles.',
      ],
    },
    {
      ...P.gregorienne,
      q: 'Quelle réforme rend l’Église plus cohérente et soudée vers le XIe siècle ?',
      a: 'la réforme grégorienne',
      wrong: [
        {
          label: 'la Réforme protestante',
          why: 'Les réformes protestantes appartiennent au XVIe siècle, au thème suivant du programme.',
        },
        {
          label: 'la paix de Dieu',
          why: 'La paix de Dieu est un mouvement de protection, pas une réforme de l’Église.',
        },
        { label: 'le traité de Verdun', why: 'Le traité de Verdun (843) partage l’empire carolingien.' },
      ],
      gap: ['La réforme ', ' rend l’Église plus cohérente et soudée.', ['grégorienne', 'gregorienne']],
      indice: 'Cette réforme date du début de la période, vers le XIe siècle.',
      etapes: [
        'Repère l’époque : le début de la période, vers le XIe siècle.',
        'Rappelle-toi que cette réforme rend l’Église plus cohérente et soudée.',
      ],
    },
    {
      ...P.paixDieu,
      q: 'Pourquoi l’Église lance-t-elle la paix de Dieu aux Xe et XIe siècles ?',
      a: 'pour protéger ses biens et les populations',
      wrong: [
        {
          label: 'pour déclencher la guerre de Cent Ans',
          why: 'La guerre de Cent Ans commence en 1337, bien plus tard, et la paix de Dieu vise à protéger.',
        },
        { label: 'pour fonder des universités', why: 'Les universités sont un autre sujet : la paix de Dieu protège.' },
        {
          label: 'pour supprimer la chevalerie',
          why: 'L’Église ne supprime pas la chevalerie : elle la bénit ensuite et l’entraîne dans les croisades.',
        },
      ],
      gap: ['Avec la paix de ', ', l’Église protège ses biens et les populations.', ['Dieu']],
      indice: 'Pense à ceux que l’Église veut protéger des violences.',
      etapes: [
        'Repère les dates : les Xe et XIe siècles.',
        'Rappelle-toi que ce mouvement protège les biens d’Église et les populations.',
      ],
    },
    {
      ...P.universites,
      q: 'Qu’apprend-on dans les universités, contrôlées par l’Église ?',
      a: 'le droit canon et le droit romain',
      wrong: [
        { label: 'la machine à vapeur', why: 'La machine à vapeur appartient à l’âge industriel, au XIXe siècle.' },
        {
          label: 'le métier de boulanger',
          why: 'Les boulangers se forment dans leur corporation, pas à l’université.',
        },
        { label: 'seulement l’art de la guerre', why: 'On y apprend le droit : le droit canon et le droit romain.' },
      ],
      gap: ['Dans les universités, on apprend le droit ', ' et le droit romain.', ['canon', 'canonique']],
      indice: 'Un des deux droits est celui de l’Église.',
      etapes: [
        'Repère le lieu : les universités, que l’Église contrôle.',
        'Rappelle-toi qu’on y apprend le droit de l’Église et le droit romain.',
      ],
    },
    {
      ...P.sacre,
      q: 'Que fait l’Église pour les rois de France, d’Angleterre et d’Aragon ?',
      a: 'elle les sacre',
      wrong: [
        { label: 'elle les élit', why: 'L’Église n’élit pas les rois : elle les sacre.' },
        { label: 'elle leur interdit de régner', why: 'Au contraire, en les sacrant, elle soutient leur pouvoir.' },
        {
          label: 'elle les choisit parmi les bourgeois',
          why: 'Les rois ne sont pas choisis parmi les bourgeois ; l’Église les sacre.',
        },
      ],
      gap: [
        'Par une cérémonie avec de l’huile sainte, l’Église ',
        ' les rois de France, d’Angleterre et d’Aragon.',
        ['sacre', 'consacre'],
      ],
      indice: 'Pense à la cérémonie religieuse où l’on consacre un roi.',
      etapes: [
        'Repère l’acteur : l’Église, qui agit par une cérémonie avec de l’huile sainte.',
        'Rappelle-toi que l’Église consacre les rois de France, d’Angleterre et d’Aragon.',
      ],
    },
    {
      ...P.mendiants,
      q: 'Quels ordres religieux apparaissent au XIIIe siècle ?',
      a: 'les ordres mendiants',
      wrong: [
        {
          label: 'les corporations',
          why: 'Les corporations regroupent des métiers, en ville ; ce ne sont pas des ordres religieux.',
        },
        {
          label: 'les états généraux',
          why: 'Les états généraux sont des assemblées convoquées par le roi, à partir de 1302.',
        },
        { label: 'les communes', why: 'Les communes sont des villes qui s’administrent elles-mêmes.' },
      ],
      gap: ['Au XIIIe siècle apparaissent les ordres ', '.', ['mendiants']],
      indice: 'Cherche le nom des ordres dont parle la leçon sur le XIIIe siècle.',
      etapes: [
        'Repère le siècle : le XIIIe, après la réforme grégorienne.',
        'Rappelle-toi que ces ordres naissent au XIIIe siècle et que l’Église les intègre.',
      ],
    },
    {
      ...P.suger,
      q: 'Qui est l’abbé Suger ?',
      a: 'le conseiller du roi Louis VI',
      wrong: [
        { label: 'un calife de Bagdad', why: 'Les califes gouvernent le monde musulman ; Suger est un abbé chrétien.' },
        { label: 'un chef de la jacquerie', why: 'La jacquerie date de 1358 ; Suger vit au XIIe siècle.' },
        { label: 'un bourgeois de Flandre', why: 'Suger est un homme d’Église, abbé de Saint-Denis.' },
      ],
      gap: ['L’abbé Suger est le conseiller du roi Louis ', '.', ['VI', '6']],
      indice: 'Il est abbé, et il conseille un roi.',
      etapes: [
        'Repère son titre : abbé, donc homme d’Église.',
        'Rappelle-toi qu’il est un homme de la réforme grégorienne et le conseiller du roi Louis VI.',
      ],
    },
    {
      ...P.necropole,
      q: 'Quel rôle joue la basilique de Saint-Denis pour les rois de France ?',
      a: 'elle est leur nécropole',
      wrong: [
        { label: 'elle est leur palais', why: 'La basilique est un édifice religieux où les rois sont enterrés.' },
        {
          label: 'elle est le lieu de leur élection',
          why: 'Les rois ne sont pas élus ; à Saint-Denis, ils sont enterrés.',
        },
        {
          label: 'elle est une université',
          why: 'Une université est un lieu d’étude ; la basilique est la nécropole royale.',
        },
      ],
      gap: ['La basilique de Saint-Denis est la ', ' des rois de France.', ['nécropole', 'necropole', 'sépulture']],
      indice: 'Pense au lieu où l’on enterre les défunts.',
      etapes: [
        'Repère le mot « basilique » : c’est une grande église.',
        'Rappelle-toi que les rois de France y sont enterrés.',
      ],
    },
  ],
  paires3: [
    ['La paroisse', 'Cadre de vie des paysans'],
    ['La paix de Dieu', 'Protège les biens d’Église et les populations'],
    ['L’université', 'Lieu où l’on apprend le droit'],
  ],
  paires5: [
    ['La réforme grégorienne', 'Rend l’Église plus cohérente et soudée'],
    ['Les ordres mendiants', 'Nés au XIIIe siècle'],
    ['L’abbé Suger', 'Conseiller du roi Louis VI'],
    ['Le sacre', 'Cérémonie religieuse où l’Église consacre le roi'],
    ['La basilique de Saint-Denis', 'Nécropole des rois de France'],
  ],
  libres: [
    {
      ...P.paroisse,
      q: 'Dans quel cadre religieux vivent les paysans ? (un mot)',
      accepted: ['paroisse', 'la paroisse', 'une paroisse'],
      traps: [
        { text: 'commune', why: 'La commune est une ville qui s’administre elle-même.' },
        {
          text: 'seigneurie',
          why: 'La seigneurie est le territoire du seigneur ; le cadre de vie religieux est la paroisse.',
        },
      ],
      indice: 'Pense au territoire de l’église du village.',
      etapes: [
        'Repère les paysans : ils vivent autour de leur église.',
        'Rappelle-toi que ce cadre est celui de leur vie religieuse.',
      ],
    },
    {
      ...P.mendiants,
      q: 'Comment appelle-t-on les ordres religieux nés au XIIIe siècle ? (deux mots)',
      accepted: ['ordres mendiants', 'les ordres mendiants', 'ordre mendiant', 'mendiants'],
      traps: [
        { text: 'corporations', why: 'Les corporations regroupent des gens de métier, en ville.' },
        {
          text: 'croisés',
          why: 'Les croisés sont des combattants des croisades, pas un ordre religieux du XIIIe siècle.',
        },
      ],
      indice: 'Un des deux mots est un adjectif qui qualifie les ordres.',
      etapes: ['Repère le siècle : le XIIIe.', 'Rappelle-toi que ces ordres religieux naissent à cette époque.'],
    },
    {
      ...P.paixDieu,
      q: 'Quel mouvement l’Église lance-t-elle aux Xe et XIe siècles pour protéger ses biens et les populations ?',
      accepted: ['paix de Dieu', 'la paix de Dieu'],
      traps: [
        {
          text: 'chevalerie',
          why: 'La chevalerie désigne des guerriers que l’Église bénit ensuite : ce n’est pas le mouvement de protection.',
        },
        {
          text: 'croisade',
          why: 'L’Église entraîne ensuite la chevalerie dans les croisades, mais le mouvement de protection est la paix de Dieu.',
        },
        {
          text: 'réforme grégorienne',
          why: 'La réforme grégorienne rend l’Église plus soudée ; elle ne vise pas à protéger les populations.',
        },
      ],
      indice: 'Cherche dans la leçon un mouvement lancé aux Xe et XIe siècles.',
      etapes: [
        'Repère les dates : les Xe et XIe siècles.',
        'Rappelle-toi que ce mouvement protège les biens d’Église et les populations.',
      ],
    },
    {
      ...P.necropole,
      q: 'Quelle basilique, construite par l’abbé Suger, sert de nécropole aux rois de France ? (un nom)',
      accepted: [
        'Saint-Denis',
        'Saint Denis',
        'St-Denis',
        'St Denis',
        'basilique de Saint-Denis',
        'la basilique de Saint-Denis',
      ],
      traps: [
        { text: 'Aix-la-Chapelle', why: 'Aix-la-Chapelle est la ville du palais de Charlemagne.' },
        { text: 'Prisches', why: 'Prisches est connue pour sa charte de franchises de 1158.' },
      ],
      indice: 'Pense à la basilique près de Paris où sont enterrés les rois.',
      etapes: [
        'Repère les mots clés : Suger et nécropole des rois.',
        'Rappelle-toi que Suger a construit la basilique gothique de ce nom.',
      ],
    },
  ],
  docs: [
    {
      title: 'Une paroisse de campagne',
      lines: [
        'Au centre du village se dresse l’église de la paroisse.',
        'Le prêtre baptise les enfants, marie les fidèles et enterre les morts.',
        'Le dimanche, les paysans viennent écouter la messe.',
        'Le seigneur du lieu est un abbé : la terre appartient à une abbaye.',
        'L’Église est ainsi riche en terres, tout en enseignant des valeurs chrétiennes.',
      ],
      qs: [
        {
          ...P.paroisse,
          q: 'Quel cadre de vie l’église du village organise-t-elle pour les paysans ?',
          a: 'la paroisse',
          wrong: [
            { label: 'la commune', why: 'Le texte décrit un village rural et son église, pas une ville libre.' },
            {
              label: 'la corporation',
              why: 'La corporation regroupe un métier en ville ; ligne 1, il s’agit de la paroisse.',
            },
          ],
          indice: 'Relis la ligne 1.',
          etapes: [
            'Relis la ligne 1 : cherche l’église au centre du village.',
            'Remarque qu’elle est celle de la paroisse, le cadre de vie des paysans.',
          ],
        },
        {
          ...P.encadre,
          q: 'Que montre la ligne 2 sur le rôle de l’Église ?',
          a: 'elle encadre la vie quotidienne des fidèles',
          wrong: [
            {
              label: 'elle s’occupe seulement du commerce',
              why: 'La ligne 2 parle de baptêmes, mariages et enterrements.',
            },
            {
              label: 'elle n’intervient jamais dans la vie des paysans',
              why: 'Au contraire, elle accompagne chaque étape de la vie (ligne 2).',
            },
          ],
          indice: 'Relis la ligne 2.',
          etapes: [
            'Relis la ligne 2 : cherche ce que fait le prêtre.',
            'Remarque qu’il baptise, marie et enterre : l’Église encadre la vie quotidienne.',
          ],
        },
        {
          ...P.paroisse,
          q: 'D’après la ligne 4, qui est le seigneur du lieu ?',
          a: 'un abbé, seigneur religieux',
          wrong: [
            { label: 'un bourgeois de la commune', why: 'Ligne 4 : le seigneur est un abbé, un homme d’Église.' },
            { label: 'le basileus', why: 'Le basileus règne à Constantinople ; ligne 4, le seigneur est un abbé.' },
          ],
          indice: 'Relis la ligne 4.',
          etapes: [
            'Relis la ligne 4 : cherche le seigneur du lieu.',
            'Remarque que la terre appartient à une abbaye : c’est une seigneurie religieuse.',
          ],
        },
      ],
    },
    {
      title: 'Suger et l’abbaye de Saint-Denis',
      lines: [
        'Au XIIe siècle, l’abbé Suger dirige l’abbaye de Saint-Denis, près de Paris.',
        'Homme de la réforme grégorienne, il est aussi le conseiller du roi Louis VI.',
        'Il est le constructeur de la basilique gothique.',
        'Les rois de France y sont enterrés : c’est leur nécropole.',
        'Le roi, sacré par l’Église, trouve en elle son principal soutien.',
      ],
      qs: [
        {
          ...P.suger,
          q: 'Quel lien unit Suger au pouvoir royal ?',
          a: 'il est le conseiller du roi Louis VI',
          wrong: [
            { label: 'il est le fils du roi', why: 'Ligne 2 : Suger est le conseiller du roi, pas son fils.' },
            { label: 'il est l’ennemi du roi', why: 'Ligne 2 : il conseille le roi, il ne le combat pas.' },
          ],
          indice: 'Relis la ligne 2.',
          etapes: [
            'Relis la ligne 2 : cherche le rôle de Suger auprès du roi.',
            'Remarque qu’il est le conseiller du roi Louis VI.',
          ],
        },
        {
          ...P.necropole,
          q: 'Pourquoi la basilique de Saint-Denis compte-t-elle pour la monarchie ?',
          a: 'les rois de France y sont enterrés',
          wrong: [
            { label: 'les rois y sont élus', why: 'Ligne 4 : les rois y sont enterrés ; ils ne sont pas élus.' },
            {
              label: 'les états généraux y siègent',
              why: 'Le texte ne parle pas des états généraux : relis la ligne 4.',
            },
          ],
          indice: 'Relis la ligne 4.',
          etapes: [
            'Relis la ligne 4 : cherche ce qui se trouve dans la basilique.',
            'Remarque que les rois de France y sont enterrés : c’est leur nécropole.',
          ],
        },
        {
          ...P.soutien,
          q: 'Que montre la ligne 5 des relations entre l’Église et la monarchie ?',
          a: 'l’Église soutient la monarchie',
          wrong: [
            {
              label: 'l’Église combat la monarchie',
              why: 'Ligne 5 : le roi trouve dans l’Église son principal soutien.',
            },
            { label: 'l’Église ignore le roi', why: 'Ligne 5 : l’Église sacre le roi et le soutient.' },
          ],
          indice: 'Relis la ligne 5.',
          etapes: [
            'Relis la ligne 5 : cherche ce que l’Église fait pour le roi.',
            'Remarque qu’elle sacre le roi et qu’elle est son principal soutien.',
          ],
        },
      ],
    },
  ],
};

// ——— Notion 4 : l'affirmation de l'État monarchique ———

const etat: Notion = {
  id: 'h5-etat-monarchique',
  title: 'L’affirmation de l’État monarchique (Capétiens et Valois)',
  memo: [
    'En 987, **Hugues Capet** est couronné roi : son domaine, en Île-de-France et dans l’Orléanais, devient le **domaine royal** des **Capétiens**.',
    'D’abord **suzerain** de puissants princes, le roi devient **souverain** : le règne de Philippe Auguste (1180-1223) est un tournant, et Louis IX est canonisé en 1297.',
    'Philippe IV le Bel s’entoure de **légistes** et convoque les **états généraux** en 1302 ; avec la **guerre de Cent Ans** (1337-1453), le royaume des **Valois** devient national ; l’**impôt permanent** est levé dès 1360.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'Le roi Louis IX est devenu saint Louis en 1297.',
    source: P.louisIX.source,
    citation: P.louisIX.quote,
  },
  faits: [
    {
      ...P.repere987,
      q: 'Qui est couronné et sacré roi en 987 ?',
      a: 'Hugues Capet',
      wrong: [
        { label: 'Charlemagne', why: 'Charlemagne est couronné empereur en 800, pas roi en 987.' },
        { label: 'Philippe Auguste', why: 'Philippe Auguste règne de 1180 à 1223.' },
        { label: 'Louis IX', why: 'Louis IX règne de 1226 à 1270.' },
      ],
      gap: ['En 987, ', ' est couronné et sacré roi.', ['Hugues Capet']],
      indice: 'Il est « duc de France » avant de devenir roi.',
      etapes: ['Repère l’année : 987.', 'Rappelle-toi que ce « duc de France » est couronné et sacré roi en 987.'],
    },
    {
      ...P.hugues,
      q: 'Que devient le domaine d’Hugues Capet quand il devient roi ?',
      a: 'le domaine royal',
      wrong: [
        { label: 'une commune', why: 'Une commune est une ville qui s’administre elle-même.' },
        {
          label: 'le Saint-Empire romain germanique',
          why: 'Le Saint-Empire naît en 962 avec Otton Ier, hors du royaume de France.',
        },
        { label: 'une seigneurie d’Église', why: 'Le domaine d’Hugues Capet devient celui du roi.' },
      ],
      gap: ['Le domaine d’Hugues Capet devient le domaine ', '.', ['royal']],
      indice: 'Pense aux terres qui appartiennent au roi.',
      etapes: [
        'Repère le lieu : l’Île-de-France et l’Orléanais.',
        'Rappelle-toi que le domaine d’Hugues Capet devient celui du roi quand il règne.',
      ],
    },
    {
      ...P.bouvines,
      q: 'En quelle année a lieu la bataille de Bouvines ?',
      a: '1214',
      wrong: [
        { label: '987', why: '987 est l’année du sacre d’Hugues Capet.' },
        { label: '1453', why: '1453 marque la fin de la guerre de Cent Ans.' },
        { label: '1302', why: '1302 est l’année où Philippe IV le Bel commence à convoquer des états généraux.' },
      ],
      gap: ['La bataille de Bouvines a lieu en ', '.', ['1214']],
      indice: 'Cette bataille a lieu au début du XIIIe siècle.',
      etapes: [
        'Repère le roi concerné : Philippe Auguste (1180-1223).',
        'Rappelle-toi que la bataille de Bouvines (1214) marque un tournant de son règne.',
      ],
    },
    {
      ...P.louisIX,
      q: 'Sous quel roi le prestige religieux de la monarchie atteint-il son apogée ?',
      a: 'Louis IX',
      wrong: [
        { label: 'Hugues Capet', why: 'Hugues Capet ouvre la dynastie, quand le roi est encore faible.' },
        { label: 'Philippe IV le Bel', why: 'Philippe IV le Bel est connu pour ses légistes et les états généraux.' },
        { label: 'Charles VII', why: 'Charles VII est un acteur de la guerre de Cent Ans.' },
      ],
      gap: [
        'Le roi ',
        ', canonisé en 1297, a porté le prestige religieux de la monarchie à son apogée.',
        ['Louis IX', 'Louis 9', 'saint Louis'],
      ],
      indice: 'Ce roi devient un saint après sa mort.',
      etapes: [
        'Repère le mot « religieux » : le prestige du roi vient de sa sainteté.',
        'Rappelle-toi que Louis IX (1226-1270) est canonisé en 1297 et devient saint Louis.',
      ],
    },
    {
      ...P.legistes,
      q: 'De qui Philippe IV le Bel s’entoure-t-il pour gouverner ?',
      a: 'de légistes, des juristes',
      wrong: [
        { label: 'de califes', why: 'Les califes gouvernent le monde musulman.' },
        { label: 'de vilains', why: 'Les vilains sont les paysans des seigneuries.' },
        { label: 'de moines mendiants', why: 'Les ordres mendiants sont religieux ; le roi s’entoure de juristes.' },
      ],
      gap: ['Philippe IV le Bel s’entoure de ', ', c’est-à-dire de juristes.', ['légistes', 'legistes']],
      indice: 'Pense à ce qu’il faut savoir pour écrire et appliquer des lois.',
      etapes: [
        'Repère le roi concerné : Philippe IV le Bel (1285-1314).',
        'Rappelle-toi qu’il s’entoure de « légistes », c’est-à-dire de juristes.',
      ],
    },
    {
      ...P.legistes,
      q: 'Quelle assemblée Philippe IV le Bel convoque-t-il à partir de 1302 ?',
      a: 'les états généraux',
      wrong: [
        { label: 'le concile de Nicée', why: 'Le concile de Nicée réunit des évêques en 325.' },
        { label: 'la paix de Dieu', why: 'La paix de Dieu est un mouvement lancé par l’Église, pas une assemblée.' },
        { label: 'le Sénat romain', why: 'Le Sénat appartient à Rome, dans l’Antiquité.' },
      ],
      gap: ['À partir de 1302, Philippe IV le Bel convoque des ', '.', ['états généraux', 'etats generaux']],
      indice: 'Pense à une assemblée que le roi réunit.',
      etapes: [
        'Repère l’année : 1302, sous Philippe IV le Bel.',
        'Rappelle-toi qu’il convoque alors des états généraux.',
      ],
    },
    {
      ...P.impot,
      q: 'À partir de quelle année l’impôt permanent est-il levé ?',
      a: '1360',
      wrong: [
        { label: '987', why: '987 est l’année du sacre d’Hugues Capet.' },
        { label: '1214', why: '1214 est l’année de la bataille de Bouvines.' },
        { label: '1453', why: '1453 marque la fin de la guerre de Cent Ans.' },
      ],
      gap: ['L’impôt permanent est levé à partir de ', '.', ['1360']],
      indice: 'Cette année se situe pendant la guerre de Cent Ans.',
      etapes: [
        'Repère le sens du mot « permanent » : un impôt qui ne s’arrête plus.',
        'Rappelle-toi que l’impôt permanent est levé à partir de 1360, ce qui renforce l’administration royale.',
      ],
    },
    {
      ...P.centAns,
      q: 'Quelles sont les dates de la guerre de Cent Ans ?',
      a: '1337-1453',
      wrong: [
        { label: '1180-1223', why: 'Ce sont les dates du règne de Philippe Auguste.' },
        { label: '1347-1352', why: 'Ce sont les dates de la peste noire.' },
        { label: '1226-1270', why: 'Ce sont les dates du règne de Louis IX.' },
      ],
      gap: ['La guerre de Cent Ans dure de 1337 à ', '.', ['1453']],
      indice: 'Cette guerre dure plus d’un siècle.',
      etapes: [
        'Repère le nom : « Cent Ans » annonce une très longue guerre.',
        'Rappelle-toi qu’elle commence en 1337 et finit en 1453.',
      ],
    },
    {
      ...P.capetiensValois,
      q: 'Quelles sont les deux dynasties de rois de France étudiées dans l’affirmation de l’État, après 987 ?',
      a: 'les Capétiens et les Valois',
      wrong: [
        { label: 'les Omeyyades et les Abbassides', why: 'Ce sont des dynasties de califes, dans le monde musulman.' },
        {
          label: 'les Mérovingiens et les Carolingiens',
          why: 'Ces dynasties franques règnent avant la période (avant 987).',
        },
        { label: 'les Han', why: 'Les Han sont une dynastie chinoise de l’Antiquité.' },
      ],
      gap: ['Le royaume étudié est celui des Capétiens et des ', '.', ['Valois']],
      indice: 'Pense à une seconde dynastie de rois de France.',
      etapes: [
        'Repère la première dynastie : les Capétiens, avec Hugues Capet.',
        'Rappelle-toi que le programme étudie le royaume des Capétiens et des Valois.',
      ],
    },
    {
      ...P.suzerain,
      q: 'Aux XIe et XIIe siècles, que représente le roi pour les puissants princes ?',
      a: 'leur suzerain, encore faible',
      wrong: [
        { label: 'leur calife', why: 'Le calife est le successeur de Muhammad, dans le monde musulman.' },
        {
          label: 'leur souverain tout-puissant',
          why: 'Aux XIe et XIIe siècles, le roi est encore faible ; il ne devient souverain que plus tard.',
        },
        { label: 'leur vassal', why: 'Un vassal dépend d’un seigneur : face aux princes, le roi est le suzerain.' },
      ],
      gap: [
        'Le seigneur dont dépendent des vassaux est un ',
        ' : c’est le cas du roi face aux grands princes.',
        ['suzerain'],
      ],
      indice: 'Au début, le roi est faible face aux princes.',
      etapes: [
        'Repère l’époque : les XIe et XIIe siècles.',
        'Rappelle-toi que le roi est alors un suzerain faible, qui deviendra peu à peu souverain.',
      ],
    },
  ],
  paires3: [
    ['Hugues Capet', 'Couronné et sacré roi en 987'],
    ['Philippe Auguste', 'Son règne (1180-1223) est un tournant'],
    ['Louis IX', 'Canonisé en 1297'],
  ],
  paires5: [
    ['Les légistes', 'Juristes de Philippe IV le Bel'],
    ['Les états généraux', 'Convoqués à partir de 1302'],
    ['L’impôt permanent', 'Levé à partir de 1360'],
    ['Bouvines', 'Bataille de 1214'],
    ['Le domaine royal', 'Terres du roi, d’abord en Île-de-France et dans l’Orléanais'],
  ],
  frise: [
    { ...P.repere987, label: 'Couronnement et sacre d’Hugues Capet', date: '987' },
    { ...P.bouvines, label: 'Bataille de Bouvines', date: '1214' },
    { ...P.louisIX, label: 'Louis IX est canonisé et devient saint Louis', date: '1297' },
    { ...P.legistes, label: 'États généraux convoqués par Philippe IV le Bel', date: '1302' },
    { ...P.centAns, label: 'Guerre de Cent Ans', date: '1337-1453' },
  ],
  libres: [
    {
      ...P.repere987,
      q: 'Quel roi est couronné et sacré en 987 ? (prénom et nom)',
      accepted: ['Hugues Capet'],
      traps: [
        { text: 'Philippe Auguste', why: 'Philippe Auguste règne de 1180 à 1223.' },
        { text: 'Charlemagne', why: 'Charlemagne est couronné empereur en 800.' },
      ],
      indice: 'Il est « duc de France » avant de régner.',
      etapes: ['Repère l’année : 987.', 'Rappelle-toi que ce roi est couronné et sacré en 987.'],
    },
    {
      ...P.bouvines,
      q: 'Quelle bataille de 1214 renforce le pouvoir de Philippe Auguste ? (un nom)',
      accepted: ['Bouvines', 'la bataille de Bouvines', 'bataille de Bouvines'],
      traps: [
        { text: 'Verdun', why: 'Verdun est le traité de 843 qui partage l’empire carolingien.' },
        { text: 'Prisches', why: 'Prisches est connue pour sa charte de franchises de 1158.' },
      ],
      indice: 'Pense à la bataille qui marque le règne de Philippe Auguste.',
      etapes: [
        'Repère le roi : Philippe Auguste (1180-1223).',
        'Rappelle-toi que la bataille de Bouvines (1214) renforce son pouvoir.',
      ],
    },
    {
      ...P.legistes,
      q: 'Comment appelle-t-on les juristes dont s’entoure Philippe IV le Bel ? (un mot)',
      accepted: ['légistes', 'les légistes', 'legistes', 'les legistes', 'légiste'],
      traps: [
        { text: 'vassaux', why: 'Les vassaux sont des guerriers liés à un seigneur, pas des juristes.' },
        { text: 'bourgeois', why: 'Les bourgeois sont les marchands des villes.' },
      ],
      indice: 'Pense aux juristes du roi.',
      etapes: [
        'Repère le roi : Philippe IV le Bel.',
        'Rappelle-toi qu’il s’entoure de « légistes », nom donné aux juristes.',
      ],
    },
    {
      ...P.impot,
      q: 'Complète le nom de cet impôt royal, levé à partir de 1360 et qui n’est plus exceptionnel : l’impôt … (un mot)',
      accepted: ['permanent', 'impôt permanent', 'l’impôt permanent', 'impot permanent', 'l’impot permanent'],
      traps: [
        {
          text: 'seigneurial',
          why: 'Cet impôt est levé par le roi, pas par un seigneur ; on le dit permanent car il dure dans le temps.',
        },
        {
          text: 'exceptionnel',
          why: 'C’est l’inverse : l’impôt n’est plus exceptionnel, il devient permanent à partir de 1360.',
        },
      ],
      indice: 'Cherche l’adjectif qui dit que cet impôt n’est plus exceptionnel.',
      etapes: [
        'Repère l’année : 1360, pendant la guerre de Cent Ans.',
        'Rappelle-toi que cet impôt renforce l’appareil administratif du roi.',
      ],
    },
  ],
  docs: [
    {
      title: 'Le roi capétien, de 987 à Bouvines',
      lines: [
        'En 987, Hugues Capet, duc de France, est couronné et sacré roi.',
        'Son domaine, en Île-de-France et dans l’Orléanais, devient le domaine royal.',
        'Le sacre lui donne un caractère sacré, mais les grands seigneurs restent puissants.',
        'En 1214, la bataille de Bouvines renforce le pouvoir de Philippe Auguste.',
        'Le roi prend le contrôle de riches fiefs du nord du royaume.',
      ],
      qs: [
        {
          ...P.hugues,
          q: 'Où se trouve le domaine d’Hugues Capet ?',
          a: 'en Île-de-France et dans l’Orléanais',
          wrong: [
            {
              label: 'en Bretagne et en Bourgogne',
              why: 'Ligne 2 : le domaine est en Île-de-France et dans l’Orléanais ; la Bretagne et la Bourgogne restent longtemps autonomes.',
            },
            { label: 'en Flandre et en Italie du Nord', why: 'Ligne 2 : relis le nom des régions du domaine.' },
          ],
          indice: 'Relis la ligne 2.',
          etapes: [
            'Relis la ligne 2 : cherche où se trouve le domaine.',
            'Remarque qu’il s’étend en Île-de-France et dans l’Orléanais.',
          ],
        },
        {
          ...P.caractereSacre,
          q: 'Quelle ressource le sacre apporte-t-il au roi ?',
          a: 'un caractère sacré',
          wrong: [
            { label: 'une armée permanente', why: 'Ligne 3 : le sacre donne un caractère sacré, pas une armée.' },
            { label: 'l’impôt permanent', why: 'L’impôt permanent n’est levé qu’à partir de 1360.' },
          ],
          indice: 'Relis la ligne 3.',
          etapes: [
            'Relis la ligne 3 : cherche ce que le sacre apporte.',
            'Remarque que le sacre donne au roi un caractère sacré, même si les grands restent puissants.',
          ],
        },
        {
          ...P.bouvines,
          q: 'Que gagne le roi après Bouvines ?',
          a: 'le contrôle de riches fiefs du nord du royaume',
          wrong: [
            { label: 'l’empire byzantin', why: 'L’empire byzantin a pour capitale Constantinople ; relis la ligne 5.' },
            { label: 'la Bretagne et la Bourgogne', why: 'Ligne 5 : il s’agit des fiefs du nord du royaume.' },
          ],
          indice: 'Relis la ligne 5.',
          etapes: [
            'Relis la ligne 5 : cherche ce que le roi contrôle après Bouvines.',
            'Remarque qu’il prend le contrôle de riches fiefs du nord du royaume.',
          ],
        },
      ],
    },
    {
      title: 'Un État qui se renforce (XIVe-XVe siècles)',
      lines: [
        'Philippe IV le Bel s’entoure de légistes, des spécialistes du droit.',
        'À partir de 1302, il convoque des états généraux.',
        'Pendant la guerre de Cent Ans (1337-1453), l’impôt permanent est levé à partir de 1360.',
        'Charles VII et Jeanne d’Arc sont des acteurs importants de cette guerre.',
        'Le royaume de France en sort transformé en royaume national.',
      ],
      qs: [
        {
          ...P.impot,
          q: 'D’après le texte, quelle ressource nouvelle le roi obtient-il à partir de 1360 ?',
          a: 'l’impôt permanent',
          wrong: [
            { label: 'le butin des croisades', why: 'Ligne 3 : la ressource nouvelle est l’impôt permanent.' },
            {
              label: 'les profits de la foire de Saint-Denis',
              why: 'Cette foire profite à l’abbaye de Saint-Denis ; ligne 3, il s’agit de l’impôt permanent.',
            },
          ],
          indice: 'Relis la ligne 3.',
          etapes: [
            'Relis la ligne 3 : cherche la nouveauté de 1360.',
            'Remarque que l’impôt permanent est levé à partir de cette année.',
          ],
        },
        {
          ...P.acteurs,
          q: 'Quels acteurs importants de la guerre de Cent Ans le texte cite-t-il ?',
          a: 'Charles VII et Jeanne d’Arc',
          wrong: [
            { label: 'Hugues Capet et Suger', why: 'Ils vivent bien avant la guerre de Cent Ans ; relis la ligne 4.' },
            { label: 'Philippe Auguste et Louis IX', why: 'Ils règnent aux XIIe et XIIIe siècles ; relis la ligne 4.' },
          ],
          indice: 'Relis la ligne 4.',
          etapes: [
            'Relis la ligne 4 : cherche les noms propres cités.',
            'Remarque que Charles VII et Jeanne d’Arc sont des acteurs importants de la guerre.',
          ],
        },
        {
          ...P.royaumeNational,
          q: 'Que devient le royaume de France avec la guerre de Cent Ans ?',
          a: 'un royaume national',
          wrong: [
            { label: 'une commune', why: 'Une commune est une ville qui s’administre elle-même.' },
            { label: 'un califat', why: 'Le califat est le pouvoir du calife, dans le monde musulman.' },
          ],
          indice: 'Relis la ligne 5.',
          etapes: [
            'Relis la ligne 5 : cherche ce que devient le royaume.',
            'Remarque que la guerre de Cent Ans le transforme en royaume national.',
          ],
        },
      ],
    },
  ],
};

export const NOTIONS: readonly Notion[] = [seigneurial, urbaine, eglise, etat];
export const SKILLS: readonly Skill[] = NOTIONS.map(notion);
