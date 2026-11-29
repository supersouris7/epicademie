import { choice } from '../build.ts';
import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, Skill } from '../types.ts';
import {
  CHRONOLOGIES,
  DOCUMENTS_REGLES,
  DOSSIERS_6E,
  ENIGMES_6E,
  EXTRAITS_PIEGES,
  EXTRAITS_PROCHES,
  EXTRAITS_TYPES,
  FAUSSES_PISTES,
  GENRES,
  IMPLICITES_PROCHES,
  IMPLICITES_SIMPLES,
  LONGS_GENRES,
  LONGS_INFERENCE,
  LONGS_MOTS,
  LONGS_RECITS,
  MOTS_6E,
  PAIRES_6E,
  POLYSEMIE_6E,
  REPRISES_6E,
  RESUMES_FINS,
  RESUMES_SIMPLES,
  RETOURS_ARRIERE,
  faitLecture6e,
  sourcesLecture6e,
  type Chronologie,
  type Dossier,
  type Emploi,
  type ExtraitGenre,
  type Genre,
  type Long,
  type Mot,
} from './lecture-6e.donnees.ts';
import type { Choix, Saisie } from './lecture-cm2.donnees.ts';
import { avecSansArticle, ecrire, ranger, tolerer } from './lecture-outils.ts';
import { appariement, at, document, pickN } from './outils.ts';

/**
 * Chapitre « Lire et comprendre » (6e). Programme de français du cycle 3 (BO du 17 avril 2025), sixième : sens global
 * d’un texte, genres, informations implicites, documents composites, sens d’un mot inconnu.
 */
const programme = (id: string) =>
  `Programme de français du cycle 3 (BO du 17 avril 2025), 6e — « ${faitLecture6e(id).citation} »`;

const sansPoint = (t: string) => t.replace(/\.$/, '');
const unSur = (rng: Rng, n: number) => rng.int(1, n) === 1;

// ───────────────────────── Formes communes ─────────────────────────

/** QCM sur un texte : `n` distracteurs ; la dernière bulle donne la réponse. */
export function qcm(
  rng: Rng,
  c: Choix,
  n: 2 | 3,
  { consigne, methode, hint }: { readonly consigne: string; readonly methode: Rich; readonly hint: string },
): QuestionDraft {
  const { answer, traps } = choice(
    rng,
    c.bon,
    c.faux.slice(0, n).map(([label, why]) => ({ label, why })),
  );
  return {
    prompt: `${consigne} ${c.question}`,
    figure: document(c.titre, c.lignes),
    answer,
    traps,
    hint,
    steps: [methode, c.preuve, `Retiens la réponse : **${sansPoint(c.bon)}**.`],
    targetSeconds: 60,
  };
}

/** Association : colonne de droite mélangée ; les réponses tiennent en une ou deux bulles. */
export function relier(
  rng: Rng,
  prompt: string,
  paires: readonly (readonly [string, string])[],
  q: { readonly hint: string; readonly methode: Rich; readonly figure?: ReturnType<typeof document> },
): QuestionDraft {
  const { right, pairs } = appariement(
    rng,
    paires.map(([, d]) => d),
  );
  const dire = (ps: typeof paires) => ps.map(([a, b]) => `${sansPoint(a)} → ${sansPoint(b)}`).join(' ; ');
  const moitie = Math.ceil(paires.length / 2);
  const reponses =
    paires.length > 3
      ? [`Retiens : **${dire(paires.slice(0, moitie))}**.`, `Retiens aussi : **${dire(paires.slice(moitie))}**.`]
      : ['Vérifie que chaque réponse ne sert qu’une fois.', `Retiens : **${dire(paires)}**.`];
  return {
    prompt,
    // La figure reprend les éléments tirés : un même énoncé montré avec d’autres paires reste distinct.
    figure:
      q.figure ??
      document(
        'À associer',
        paires.map(([a]) => a),
      ),
    answer: { kind: 'match', left: paires.map(([a]) => a), right, pairs },
    hint: q.hint,
    steps: [q.methode, ...reponses],
    targetSeconds: 90,
  };
}

/** Saisie : écritures justes (accents facultatifs) et erreurs typiques expliquées. */
export function saisie(s: Saisie, consigne: string, methode: Rich, hint: string): QuestionDraft {
  return ecrire(tolerer(s.accepted), avecSansArticle(s.pieges), {
    prompt: `${consigne} ${s.question}`,
    figure: document(s.titre, s.lignes),
    hint,
    steps: [methode, s.preuve, `Écris la réponse : **${at(s.accepted, 0)}**.`],
  });
}

export function ordonner(rng: Rng, c: Chronologie, consigne: string, methode: Rich): QuestionDraft {
  const moitie = Math.ceil(c.ordre.length / 2);
  return ranger(rng, c.ordre, {
    prompt: `${consigne} (${c.titre})`,
    figure: document(c.titre, c.lignes),
    hint: 'Cherche le tout premier fait. Les mots de temps t’aident.',
    steps: [
      methode,
      c.preuve,
      `Retiens le début : **${c.ordre.slice(0, moitie).join(' ; ')}**.`,
      `Retiens la suite : **${c.ordre.slice(moitie).join(' ; ')}**.`,
    ],
  });
}

/** Document long : trois listes puis un mot à écrire. */
export function longue(rng: Rng, l: Long, prompt: string, methode: Rich, hint: string): QuestionDraft {
  const listes = l.trous.map((t) => {
    const options = rng.shuffle([t.bon, ...t.faux]);
    return { mode: 'list' as const, options, correct: options.indexOf(t.bon) };
  });
  const etiquettes = [...l.trous.map((t) => t.etiquette), l.saisie.etiquette];
  const reponses = [...l.trous.map((t) => t.bon), at(l.saisie.accepted, 0)];
  return {
    prompt,
    figure: document(l.titre, l.lignes),
    answer: {
      kind: 'cloze',
      parts: [...etiquettes.map((e, i) => `${i === 0 ? '' : '. '}${e} `), '.'],
      blanks: [...listes, { mode: 'text' as const, accepted: tolerer(l.saisie.accepted) }],
    },
    hint,
    steps: [
      methode,
      l.preuve,
      `Retiens : **${reponses.slice(0, 2).join(' ; ')}**.`,
      `Retiens aussi : **${reponses.slice(2).join(' ; ')}**.`,
    ],
    targetSeconds: 150,
  };
}

// ───────────────────────── 1. Comprendre un récit ─────────────────────────

const LIS_TOUT = 'Lis tout le récit avant de choisir.';
const ORDRE_FAITS = 'Repère qui agit, puis range les faits.';

function recitDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return qcm(rng, rng.pick(RESUMES_SIMPLES), 2, {
        consigne: 'Lis ce récit.',
        methode: LIS_TOUT,
        hint: 'Relie le début et la fin.',
      });
    case 2:
      return qcm(rng, rng.pick(RESUMES_FINS), 3, {
        consigne: 'Lis le récit en entier.',
        methode: 'Cherche l’idée qui couvre tout le texte, pas un détail.',
        hint: 'Un détail vrai ne résume pas tout. Relis la fin.',
      });
    case 3:
      return ordonner(rng, rng.pick(CHRONOLOGIES), 'Remets les actions du récit dans l’ordre.', ORDRE_FAITS);
    case 4:
      return unSur(rng, 2)
        ? saisie(
            rng.pick(REPRISES_6E),
            'Retrouve le personnage.',
            'Repère chaque groupe de mots qui parle d’un personnage.',
            'Cherche qui a le métier, l’âge ou le lien indiqué.',
          )
        : ordonner(
            rng,
            rng.pick(RETOURS_ARRIERE),
            'Le récit revient en arrière. Range les faits du premier au dernier.',
            'Repère les mots qui renvoient au passé.',
          );
    default:
      return longue(
        rng,
        rng.pick(LONGS_RECITS),
        'Lis ce long récit. Complète chaque phrase.',
        'Lis le récit jusqu’au bout avant de répondre.',
        'Demande-toi qui agit, pourquoi, et comment tout finit.',
      );
  }
}

// ───────────────────────── 2. L'implicite ─────────────────────────

const INDICES = 'Cherche les indices, ces détails qui mettent sur la piste.';

function implicitesRelies(rng: Rng): QuestionDraft {
  const paires = pickN(rng, PAIRES_6E, 5);
  return relier(rng, 'Associe chaque phrase à ce qu’elle laisse comprendre.', paires, {
    hint: 'Pour chaque phrase, demande-toi ce que le geste montre.',
    methode: 'Lis chaque phrase et cherche ce qu’elle montre sans le dire.',
  });
}

function impliciteDraft(rng: Rng, level: Level): QuestionDraft {
  const hint = 'Relie plusieurs détails à ce que tu sais déjà.';
  switch (level) {
    case 1:
      return qcm(rng, rng.pick(IMPLICITES_SIMPLES), 2, { consigne: 'Lis entre les lignes.', methode: INDICES, hint });
    case 2:
      return qcm(rng, rng.pick(IMPLICITES_PROCHES), 3, {
        consigne: 'Lis comme un détective.',
        methode: 'Cherche au moins deux indices avant de conclure.',
        hint: 'Une proposition doit convenir à tous les détails.',
      });
    case 3:
      return saisie(rng.pick(ENIGMES_6E), 'Écris ce que tu déduis.', INDICES, hint);
    case 4:
      return unSur(rng, 2)
        ? implicitesRelies(rng)
        : saisie(
            rng.pick(FAUSSES_PISTES),
            'Attention à la fausse piste ! Écris ta réponse.',
            'Compare chaque personnage avec tous les indices.',
            'Un détail trompe. Lequel prouve vraiment ?',
          );
    default:
      return longue(
        rng,
        rng.pick(LONGS_INFERENCE),
        'Lis ce récit. Complète avec ce que tu déduis.',
        'Relie les indices de plusieurs lignes.',
        'Plusieurs lignes se complètent : compare le début et la fin.',
      );
  }
}

// ───────────────────────── 3. Les genres ─────────────────────────

const OBSERVE = 'Observe la forme, le début et la fin.';
/** Distracteurs très distincts (niveau 1). */
const ELOIGNES: Readonly<Record<Genre, readonly Genre[]>> = {
  conte: ['theatre', 'documentaire', 'poeme'],
  mythe: ['poeme', 'theatre', 'documentaire'],
  fable: ['theatre', 'documentaire', 'poeme'],
  poeme: ['theatre', 'documentaire', 'conte'],
  theatre: ['poeme', 'documentaire', 'conte'],
  documentaire: ['poeme', 'theatre', 'conte'],
};
const PROCHES: readonly Genre[] = ['conte', 'mythe', 'fable', 'documentaire'];

const pourquoiPas = (g: Genre) => `On reconnaît ${GENRES[g].nom} à ceci : ${GENRES[g].critere}.`;

function genreQcm(rng: Rng, x: ExtraitGenre, autres: readonly Genre[], consigne: string): QuestionDraft {
  const { answer, traps } = choice(
    rng,
    GENRES[x.genre].nom,
    autres.map((g) => ({ label: GENRES[g].nom, why: pourquoiPas(g) })),
  );
  return {
    prompt: `${consigne} Quel est son genre ?`,
    figure: document('Le texte', x.lignes),
    answer,
    traps,
    hint: 'Y a-t-il des répliques, une leçon finale ou des faits expliqués ?',
    steps: [OBSERVE, x.preuve, `Retiens le genre : **${GENRES[x.genre].nom}**.`],
    targetSeconds: 60,
  };
}

/** Un extrait par genre, parmi `n` genres. */
function extraitsDistincts(rng: Rng, xs: readonly ExtraitGenre[], n: number): ExtraitGenre[] {
  const genres = pickN(rng, [...new Set(xs.map((x) => x.genre))], n);
  return genres.map((g) => rng.pick(xs.filter((x) => x.genre === g)));
}

function genresRelies(rng: Rng, xs: readonly ExtraitGenre[], n: 3 | 5): QuestionDraft {
  const choisis = extraitsDistincts(rng, xs, n);
  const lettres = ['A', 'B', 'C', 'D', 'E'];
  const figure = document(
    'Les extraits',
    choisis.map((x, i) => `Extrait ${at(lettres, i)} — ${x.lignes.join(' / ')}`),
  );
  return relier(
    rng,
    'Associe chaque extrait à son genre.',
    choisis.map((x, i) => [`Extrait ${at(lettres, i)}`, GENRES[x.genre].nom] as const),
    {
      figure,
      hint: 'Cherche d’abord l’extrait le plus facile à reconnaître.',
      methode: 'Observe la forme de chaque extrait avant de choisir.',
    },
  );
}

const PIEGES_GENRE: Readonly<Record<Genre, readonly Genre[]>> = {
  conte: ['theatre', 'fable', 'mythe'],
  mythe: ['conte', 'fable'],
  fable: ['conte', 'mythe'],
  poeme: ['conte', 'theatre'],
  theatre: ['poeme', 'conte'],
  documentaire: ['conte', 'mythe'],
};

function genreSaisi(x: ExtraitGenre, consigne: string): QuestionDraft {
  const accepted = tolerer(GENRES[x.genre].accepted);
  return ecrire(accepted, avecSansArticle(PIEGES_GENRE[x.genre].map((g) => [GENRES[g].nom, pourquoiPas(g)] as const)), {
    prompt: consigne,
    figure: document('Le texte', x.lignes),
    hint: 'Y a-t-il des noms devant des paroles, ou une leçon finale ?',
    steps: [OBSERVE, x.preuve, `Écris le genre : **${GENRES[x.genre].nom}**.`],
  });
}

function genreDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const x = rng.pick(EXTRAITS_TYPES);
      return genreQcm(rng, x, pickN(rng, ELOIGNES[x.genre], 2), 'Lis ce texte.');
    }
    case 2: {
      if (unSur(rng, 3)) return genresRelies(rng, EXTRAITS_TYPES, 3);
      const x = rng.pick(EXTRAITS_PROCHES);
      return genreQcm(
        rng,
        x,
        PROCHES.filter((g) => g !== x.genre),
        'Observe bien ce texte.',
      );
    }
    case 3:
      return genreSaisi(
        rng.pick([...EXTRAITS_TYPES, ...EXTRAITS_PROCHES]),
        'Écris le genre de ce texte : conte, mythe, fable, poème, théâtre ou documentaire.',
      );
    case 4:
      return unSur(rng, 2)
        ? genresRelies(rng, [...EXTRAITS_PROCHES, ...EXTRAITS_PIEGES, ...EXTRAITS_TYPES], 5)
        : genreSaisi(rng.pick(EXTRAITS_PIEGES), 'Gare aux apparences ! Écris le genre précis de ce texte.');
    default:
      return longue(
        rng,
        rng.pick(LONGS_GENRES),
        'Lis cet extrait. Complète chaque phrase.',
        'Observe la forme, puis cherche les preuves.',
        'Regarde la mise en page, les personnages et la dernière ligne.',
      );
  }
}

// ───────────────────────── 4. Document composite ─────────────────────────

const PARTIES = 'Repère les parties : titre, texte, tableau, légende et source.';
const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

const lignesDossier = (d: Dossier, avecRegle: boolean): string[] => [
  `Titre : ${d.titre}`,
  `Texte : ${d.texte}${avecRegle ? ` ${d.regle}` : ''}`,
  `Tableau — ${d.colonne} | ${d.unite}`,
  ...d.lignes.map(([l, v]) => `${l} : ${v}`),
  `Légende : chaque nombre compte des ${d.unite}.`,
  `Source : ${d.auteur}.`,
];

const figureDossier = (d: Dossier, avecRegle = false) => document('Le document', lignesDossier(d, avecRegle));

export const maximum = (d: Dossier) => d.lignes.reduce((a, b) => (b[1] > a[1] ? b : a));
const minimum = (d: Dossier) => d.lignes.reduce((a, b) => (b[1] < a[1] ? b : a));

const NOMBRES = [
  'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize',
  'dix-sept dix-huit dix-neuf vingt',
]
  .join(' ')
  .split(' ');
const DIZAINES: Readonly<Record<number, string>> = {
  2: 'vingt',
  3: 'trente',
  4: 'quarante',
  5: 'cinquante',
  6: 'soixante',
};
/** Un nombre de 0 à 69 écrit en lettres. */
export function enLettres(n: number): string {
  if (n <= 20) return at(NOMBRES, n);
  const d = DIZAINES[Math.floor(n / 10)] ?? '';
  const u = n % 10;
  if (u === 0) return d;
  return u === 1 ? `${d} et un` : `${d}-${at(NOMBRES, u)}`;
}
const SYMBOLES: Readonly<Record<string, string>> = { kilos: 'kg', millimètres: 'mm' };
/** Écritures justes d’un nombre : chiffres ou lettres, seuls ou suivis de l’unité (entière, courte ou symbole). */
export const ecrituresNombre = (n: number, unite: string): string[] => {
  const lettres = enLettres(n);
  const nombres = [String(n), lettres, lettres.replace(/[- ]/g, ' '), lettres.replace(/ /g, '-')];
  const courte = unite.replace(/ .*/, '');
  const symbole = SYMBOLES[courte];
  const unites = [unite, courte, ...(symbole ? [symbole, unite.replace(courte, symbole)] : [])];
  return [
    ...new Set([
      ...nombres,
      ...nombres.flatMap((x) => unites.map((u) => `${x} ${u}`)),
      ...(symbole ? [`${n}${symbole}`] : []),
    ]),
  ];
};

const FEMININS: readonly string[] = ['carotte', 'courge'];

/** Écritures justes d’un nom de ligne : avec ou sans article, ou précédé du nom de la colonne. */
export function ecrituresLigne(label: string, colonne: string): string[] {
  const nu = label.replace(/^les /, '');
  // « radis » garde son s au singulier.
  const un = nu === 'radis' ? nu : nu.replace(/s$/, '');
  const autres: Readonly<Record<string, readonly string[]>> = {
    Jour: [`le ${label}`],
    Mois: [`en ${label}`, `le mois de ${label}`, `mois de ${label}`, `au mois de ${label}`],
    Légume: [`les ${label}`, `des ${label}`, un, `${FEMININS.includes(un) ? 'la' : 'le'} ${un}`],
    Équipe: [nu, `équipe des ${nu}`, `l’équipe des ${nu}`],
    Classe: [
      label,
      label.replace(' ', ''),
      label.replace('6e ', '6'),
      label.replace('6e', '6ème'),
      label.replace('6e', 'sixième'),
    ].flatMap((c) => [c, `la ${c}`, `classe de ${c}`, `la classe de ${c}`]),
    Semaine: [`la ${label}`],
    Étage: [
      `le ${label}`,
      `au ${label}`,
      label.replace(' étage', ''),
      `le ${label.replace(' étage', '')}`,
      label.replace(/-/g, ' '),
      label.replace('premier', '1er').replace('deuxième', '2e').replace('troisième', '3e'),
    ],
  };
  return [...new Set([label, ...(autres[colonne] ?? [])])];
}

function valeurChoix(rng: Rng, d: Dossier): QuestionDraft {
  const type = rng.int(1, 3);
  let c: Choix;
  if (type === 1) {
    const [label, v] = rng.pick(d.lignes);
    const autres = pickN(
      rng,
      d.lignes.filter(([l]) => l !== label),
      2,
    );
    c = {
      titre: 'Le document',
      lignes: lignesDossier(d, false),
      question: `Quel nombre correspond à « ${label} » ?`,
      bon: String(v),
      faux: autres.map(([l, x]) => [String(x), `Ce nombre est sur la ligne « ${l} ».`]),
      preuve: `Trouve la ligne « ${label} » et lis le nombre à côté.`,
    };
  } else {
    const autres = pickN(
      rng,
      DOSSIERS_6E.filter((x) => x !== d),
      2,
    );
    c =
      type === 2
        ? {
            titre: 'Le document',
            lignes: lignesDossier(d, false),
            question: 'Qui a fourni ces informations ?',
            bon: majuscule(d.auteur),
            faux: autres.map((x) => [majuscule(x.auteur), 'Ce nom n’est pas sur la ligne « Source ».']),
            preuve: 'Cherche la dernière ligne, celle de la source.',
          }
        : {
            titre: 'Le document',
            lignes: lignesDossier(d, false),
            question: 'Que comptent les nombres du tableau ?',
            bon: majuscule(d.unite),
            faux: autres.map((x) => [majuscule(x.unite), 'La légende nomme autre chose : relis-la.']),
            preuve: 'Lis la ligne de la légende, sous le tableau.',
          };
  }
  return qcm(rng, c, 2, {
    consigne: 'Lis le document.',
    methode: PARTIES,
    hint: 'Cherche la partie qui répond à la question.',
  });
}

function ouTrouver(rng: Rng, d: Dossier): QuestionDraft {
  const [label] = rng.pick(d.lignes);
  const quoi = rng.pick([
    ['le nom du dossier', 'Titre'],
    [`le nombre lié à « ${label} »`, 'Tableau'],
    ['qui a fourni les informations', 'Source'],
    [`la phrase « ${d.texte} »`, 'Texte'],
  ] as const);
  const [question, bon] = quoi;
  const roles = new Map<string, string>(DOCUMENTS_REGLES.map(([e, r]) => [e, r]));
  const { answer, traps } = choice(
    rng,
    bon,
    ['Titre', 'Tableau', 'Source', 'Texte']
      .filter((p) => p !== bon)
      .map((p) => {
        const role = roles.get(p);
        const why = role ? `Cette partie ${role}.` : 'Cette ligne commence par « Texte ».';
        return { label: p, why: `${why} Ce n’est pas ce qu’on cherche.` };
      }),
  );
  return {
    prompt: `Dans quelle partie du document trouves-tu ${question} ?`,
    figure: figureDossier(d),
    answer,
    traps,
    hint: 'Lis le mot placé au début de chaque ligne.',
    steps: [PARTIES, `Cherche la partie qui contient cette information.`, `Retiens la partie : **${bon}**.`],
    targetSeconds: 60,
  };
}

function rolesRelies(rng: Rng): QuestionDraft {
  return relier(rng, 'Associe chaque partie d’un document à son rôle.', pickN(rng, DOCUMENTS_REGLES, 3), {
    hint: 'Imagine une affiche : à quoi sert chaque partie ?',
    methode: 'Pense au rôle de chaque partie d’un document composite.',
  });
}

function prelever(rng: Rng, d: Dossier): QuestionDraft {
  const [label, v] = rng.pick(d.lignes);
  const autres = d.lignes.filter(([l]) => l !== label);
  if (unSur(rng, 2)) {
    return saisie(
      {
        titre: 'Le document',
        lignes: lignesDossier(d, false),
        question: `Quel nombre correspond à « ${label} » ?`,
        accepted: ecrituresNombre(v, d.unite),
        pieges: autres.slice(0, 2).map(([l, x]) => [String(x), `Ce nombre est sur la ligne « ${l} ».`]),
        preuve: `Cherche la ligne « ${label} » dans le tableau.`,
      },
      'Écris le nombre.',
      PARTIES,
      'Le tableau range un nombre par ligne.',
    );
  }
  const nom = autres.slice(0, 2).map(([l]) => [l, `Cette ligne ne porte pas le nombre ${v}.`] as const);
  return saisie(
    {
      titre: 'Le document',
      lignes: lignesDossier(d, false),
      question: `Quelle ligne du tableau porte le nombre ${v} ?`,
      accepted: ecrituresLigne(label, d.colonne),
      pieges: nom,
      preuve: `Cherche ${v} dans la colonne des nombres.`,
    },
    'Écris le nom de la ligne.',
    PARTIES,
    'Lis les nombres l’un après l’autre.',
  );
}

function combiner(rng: Rng, d: Dossier): QuestionDraft {
  const [max] = maximum(d);
  if (unSur(rng, 2)) {
    const autres = d.lignes.filter(([l]) => l !== max);
    return saisie(
      {
        titre: 'Le document',
        lignes: lignesDossier(d, true),
        question: `Lis la dernière phrase du texte. Quelle ligne du tableau désigne-t-elle ?`,
        accepted: ecrituresLigne(max, d.colonne),
        pieges: [
          [minimum(d)[0], 'C’est la plus petite valeur : le texte vise la plus grande.'],
          [
            at(
              autres.filter(([l]) => l !== minimum(d)[0]),
              0,
            )[0],
            'Compare encore : une autre ligne a un nombre plus grand.',
          ],
        ],
        preuve: 'Cherche le plus grand nombre du tableau, puis lis son nom.',
      },
      'Relie le texte au tableau.',
      'Repère ce que le texte demande, puis compare les nombres.',
      'La dernière phrase du texte parle d’un maximum.',
    );
  }
  const [a, b] = pickN(rng, d.lignes, 2) as [(typeof d.lignes)[number], (typeof d.lignes)[number]];
  const [haut, bas] = a[1] > b[1] ? [a, b] : [b, a];
  const ecart = haut[1] - bas[1];
  return saisie(
    {
      titre: 'Le document',
      lignes: lignesDossier(d, false),
      question: `Quel est l’écart entre « ${haut[0]} » et « ${bas[0]} » ?`,
      accepted: ecrituresNombre(ecart, d.unite),
      pieges: [
        [String(haut[1] + bas[1]), 'Tu as ajouté : un écart se calcule en soustrayant.'],
        [String(haut[1]), `C’est le nombre de « ${haut[0]} », pas l’écart.`],
      ],
      preuve: `Lis les deux nombres : ${haut[1]} et ${bas[1]}, puis soustrais.`,
    },
    'Compare deux lignes.',
    PARTIES,
    'Un écart se trouve par une soustraction.',
  );
}

function croiser(rng: Rng, d: Dossier): QuestionDraft {
  const [max, vMax] = maximum(d);
  const [min, vMin] = minimum(d);
  const reste = d.lignes.filter(([l]) => l !== max && l !== min);
  const autreAuteur = rng.pick(DOSSIERS_6E.filter((x) => x !== d)).auteur;
  const longueur: Long = {
    titre: 'Deux documents',
    lignes: [
      'Document A',
      ...lignesDossier(d, false),
      'Document B (affiche du hall)',
      d.regle,
      'Source : la vie scolaire.',
    ],
    trous: [
      { etiquette: 'Les nombres sont rangés dans', bon: 'le tableau', faux: ['le titre', 'la source'] },
      {
        etiquette: 'L’annonce du document B concerne la ligne',
        bon: `« ${max} »`,
        faux: [`« ${min} »`, `« ${at(reste, 0)[0]} »`],
      },
      { etiquette: 'Le document A a pour source', bon: d.auteur, faux: ['la vie scolaire', autreAuteur] },
    ],
    saisie: {
      etiquette: 'L’écart entre le plus grand et le plus petit nombre est',
      accepted: ecrituresNombre(vMax - vMin, d.unite),
    },
    preuve: `Calcule l’écart : ${vMax} − ${vMin}. Puis lis les deux sources.`,
  };
  return longue(
    rng,
    longueur,
    'Compare les deux documents. Complète chaque phrase.',
    'Repère les deux documents et leurs sources.',
    'Le document B ne dit pas de nom : cherche-le dans le tableau.',
  );
}

function compositeDraft(rng: Rng, level: Level): QuestionDraft {
  const d = rng.pick(DOSSIERS_6E);
  switch (level) {
    case 1:
      return valeurChoix(rng, d);
    case 2:
      return unSur(rng, 3) ? rolesRelies(rng) : ouTrouver(rng, d);
    case 3:
      return prelever(rng, d);
    case 4:
      return combiner(rng, d);
    default:
      return croiser(rng, d);
  }
}

// ───────────────────────── 5. Le sens d'un mot ─────────────────────────

const CONTEXTE = 'Lis le contexte, les mots autour du mot cherché.';
const expliquer = (m: Mot) => `Relis l’indice : ${m.indice.replace(/\.$/, '')}.`;

function sensChoix(rng: Rng, m: Mot): QuestionDraft {
  const { answer, traps } = choice(
    rng,
    m.sens,
    m.faux.map(([label, why]) => ({ label, why })),
  );
  return {
    prompt: `Lis la phrase. Que veut dire « ${m.mot} » ici ?`,
    figure: document('Dans le texte', m.lignes),
    answer,
    traps,
    hint: 'Essaie chaque proposition à la place du mot.',
    steps: [CONTEXTE, expliquer(m), `Retiens le sens : **${m.sens}**.`],
    targetSeconds: 45,
  };
}

/** Mots dont les sens se ressemblent : l’un ne sert jamais de distracteur à l’autre. */
const VOISINS: readonly (readonly string[])[] = [
  ['source', 'bassin'],
  ['sommet', 'volume', 'figure', 'échelle'],
  ['figure', 'tableau'],
];

function sensPoly(rng: Rng): QuestionDraft {
  const groupe = rng.pick(POLYSEMIE_6E);
  if (unSur(rng, 3)) {
    const trois = pickN(rng, groupe, 3);
    const mot = at(trois, 0).mot;
    return relier(
      rng,
      `Associe chaque phrase au sens du mot « ${mot} ».`,
      trois.map((e, i) => [`Phrase ${i + 1}`, e.sens] as const),
      {
        figure: document(
          'Les phrases',
          trois.map((e, i) => `Phrase ${i + 1} : ${e.phrase}`),
        ),
        hint: 'Lis chaque phrase en entier avant de choisir.',
        methode: 'Cherche dans chaque phrase les mots qui guident le sens.',
      },
    );
  }
  const e = rng.pick(groupe);
  const autres = groupe.filter((x) => x !== e).map((x) => x.sens);
  const famille = VOISINS.filter((f) => f.includes(at(groupe, 0).mot)).flat();
  const eloignes = POLYSEMIE_6E.filter((g) => g !== groupe && !famille.includes(at(g, 0).mot));
  const ailleurs = rng.pick(eloignes.flat()).sens;
  const { answer, traps } = choice(
    rng,
    e.sens,
    [...autres, ailleurs].slice(0, 3).map((label) => ({
      label,
      why:
        label === ailleurs && autres.length < 3
          ? `Ce sens ne convient pas au mot « ${e.mot} ».`
          : `Ce sens existe pour « ${e.mot} », mais pas dans cette phrase.`,
    })),
  );
  return {
    prompt: `Lis la phrase. Quel est le sens de « ${e.mot} » ici ?`,
    figure: document('Dans le texte', [e.phrase]),
    answer,
    traps,
    hint: 'Les mots autour montrent de quel domaine on parle.',
    steps: [
      'Repère le sujet de la phrase : géométrie, cuisine, histoire ou autre.',
      'Remplace le mot par chaque proposition, puis relis.',
      `Retiens le sens : **${e.sens}**.`,
    ],
    targetSeconds: 60,
  };
}

/** Mots du texte qui ne sont pas la réponse : les plus longs (pièges de recopie). */
const autresMots = (m: Mot): string[] =>
  [...new Set(m.lignes.join(' ').match(/[\p{L}]{5,}/gu) ?? [])]
    .filter((w) => !m.accepted.some((a) => a.toLowerCase().includes(w.toLowerCase())))
    .sort((a, b) => b.length - a.length)
    .slice(0, 3);

function retrouver(m: Mot): QuestionDraft {
  return ecrire(
    tolerer(m.accepted),
    autresMots(m).map((w) => [w, `« ${w} » est dans le texte, mais il ne veut pas dire cela.`] as const),
    {
      prompt: `Écris le mot du texte qui veut dire : « ${m.sens} ».`,
      figure: document('Dans le texte', m.lignes),
      hint: 'Essaie chaque mot du texte à la place du sens demandé.',
      steps: [CONTEXTE, expliquer(m), `Écris le mot : **${at(m.accepted, 0)}**.`],
    },
  );
}

function dictionnaire(rng: Rng): QuestionDraft {
  const groupe = rng.pick(POLYSEMIE_6E);
  const sens = rng.shuffle(groupe);
  const e: Emploi = rng.pick(sens);
  const n = sens.indexOf(e) + 1;
  const accepted = [String(n), enLettres(n), `sens ${n}`, `le sens ${n}`, `n°${n}`];
  return ecrire(
    accepted,
    sens
      .map((x, i) => [String(i + 1), `Le sens ${i + 1} est « ${x.sens} » : il ne va pas ici.`] as const)
      .filter(([k]) => k !== String(n)),
    {
      prompt: `Lis l’article de dictionnaire. Écris le numéro du sens employé dans la phrase.`,
      figure: document(`Article « ${e.mot} »`, [
        ...sens.map((x, i) => `Sens ${i + 1} : ${x.sens}.`),
        `Phrase : ${e.phrase}`,
      ]),
      hint: 'Essaie chaque sens à la place du mot dans la phrase.',
      steps: [
        'Lis tous les sens avant de choisir.',
        `Compare-les à la phrase : « ${e.phrase} »`,
        `Écris le numéro : **${n}**.`,
      ],
    },
  );
}

function motsRelies(rng: Rng): QuestionDraft {
  const mots = pickN(rng, MOTS_6E, 5);
  return relier(
    rng,
    'Associe chaque mot à son sens, grâce aux phrases.',
    mots.map((m) => [m.mot, m.sens] as const),
    {
      figure: document(
        'Les phrases',
        mots.map((m) => m.lignes.join(' ')),
      ),
      hint: 'Commence par le mot dont la phrase t’aide le plus.',
      methode: 'Lis la phrase de chaque mot avant de choisir.',
    },
  );
}

const motDe = (mot: string): Mot => {
  const m = MOTS_6E.find((x) => x.mot === mot);
  if (!m) throw new RangeError(`mot inconnu : ${mot}`);
  return m;
};

function motsLongs(rng: Rng): QuestionDraft {
  const t = rng.pick(LONGS_MOTS);
  const mots = t.mots.map(motDe);
  const cible = motDe(t.ecrire.mot);
  const longueur: Long = {
    titre: t.titre,
    lignes: t.lignes,
    trous: mots.map((m) => ({
      etiquette: `« ${m.mot} » veut dire`,
      bon: m.sens,
      faux: [at(m.faux, 0)[0], at(m.faux, 1)[0]],
    })),
    saisie: { etiquette: `Écris le mot du texte qui veut dire « ${t.ecrire.sens} » :`, accepted: cible.accepted },
    preuve: 'Cherche la ligne de chaque mot, puis lis les mots autour.',
  };
  return longue(
    rng,
    longueur,
    'Lis ce texte. Complète chaque phrase.',
    CONTEXTE,
    'Retrouve la ligne du mot : son entourage te guide.',
  );
}

function sensDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return sensChoix(rng, rng.pick(MOTS_6E));
    case 2:
      return sensPoly(rng);
    case 3:
      return retrouver(rng.pick(MOTS_6E));
    case 4:
      return unSur(rng, 2) ? dictionnaire(rng) : motsRelies(rng);
    default:
      return motsLongs(rng);
  }
}

// ───────────────────────── Chapitre ─────────────────────────

interface Notion {
  readonly id: string;
  readonly title: string;
  readonly memo: readonly Rich[];
  readonly factId: string;
  readonly faits: readonly string[];
  readonly sens: Sens;
  readonly generate: Skill['generate'];
}

const sens = (type: Sens['type'], text: Rich, factId: string): Sens => {
  const f = faitLecture6e(factId);
  return { type, text, source: f.source, citation: f.citation };
};

const skill = (n: Notion): Skill => ({
  id: n.id,
  title: n.title,
  levels: 5,
  version: 1,
  sens: [n.sens],
  lesson: {
    memo: n.memo,
    source: programme(n.factId),
    sources: sourcesLecture6e([n.factId, ...n.faits]),
  },
  generate: n.generate,
});

const l6 = (...ids: string[]) => ids.map((id) => `l6-def-${id}`);

export const F6_LECTURE: readonly Skill[] = [
  skill({
    id: 'f6-comprendre-recit',
    title: 'Comprendre un récit',
    memo: [
      'Un **récit** raconte des événements : cherche qui agit, pourquoi et comment tout finit.',
      'Une **reprise** désigne un personnage autrement : « le jardinier » pour « Marcel ».',
      'Les mots de temps remettent les faits dans l’ordre.',
    ],
    factId: 'l6-prog-global',
    faits: ['l6-prog-reprises', 'l6-prog-justifier', ...l6('recit')],
    sens: sens(
      'usage',
      'Chercher le sens d’un récit t’aide à devenir un lecteur autonome, qui comprend seul.',
      'l6-prog-global',
    ),
    generate: recitDraft,
  }),
  skill({
    id: 'f6-implicite',
    title: 'Lire l’implicite',
    memo: [
      'L’**implicite**, c’est ce qu’un texte laisse comprendre sans le dire.',
      'Fais une **inférence** avec des **indices** : « Zoé claque des dents », elle a froid.',
    ],
    factId: 'l6-prog-inferences',
    faits: ['l6-prog-reprises', 'l6-prog-justifier', ...l6('implicite', 'indice', 'inference')],
    sens: sens(
      'usage',
      'Repérer ce qu’un texte laisse deviner sans l’écrire t’aide à comprendre une histoire.',
      'l6-prog-reprises',
    ),
    generate: impliciteDraft,
  }),
  skill({
    id: 'f6-genres-textes',
    title: 'Reconnaître un genre',
    memo: [
      'Le **genre littéraire** d’un texte se reconnaît à ses indices : forme, personnages, fin.',
      'Un **conte** est souvent merveilleux ; un **mythe** parle souvent d’une origine ; une **fable** a souvent une **morale**.',
      'Un **poème** a des vers, qui riment souvent ; le théâtre a des **didascalies**, des indications de jeu.',
    ],
    factId: 'l6-prog-genre',
    faits: [
      'l6-prog-origines',
      'l6-prog-etiologiques',
      ...l6(
        'mythe-etres',
        'conte',
        'mythe',
        'mythe-origine',
        'fable',
        'poeme',
        'theatre',
        'didascalie',
        'replique',
        'moralite',
        'documentaire',
      ),
    ],
    sens: sens(
      'savais-tu',
      'Le mot « mythe » vient d’un mot grec qui veut dire « récit, fable ».',
      'l6-def-mythe-origine',
    ),
    generate: genreDraft,
  }),
  skill({
    id: 'f6-document-composite',
    title: 'Lire un document composite',
    memo: [
      'Un **document composite** réunit plusieurs éléments : titre, texte, tableau, **légende**, **source**.',
      'Lis chaque partie, puis mets les informations en relation.',
      'La source dit d’où vient l’information.',
    ],
    factId: 'l6-prog-composite',
    faits: [
      'l6-prog-nature-source',
      'l6-prog-comparer',
      'l6-prog-disciplines',
      ...l6('document', 'composite', 'source', 'tableau', 'titre', 'legende'),
    ],
    sens: sens('usage', 'Lire des documents te sert à apprendre dans toutes les disciplines.', 'l6-prog-disciplines'),
    generate: compositeDraft,
  }),
  skill({
    id: 'f6-sens-mot',
    title: 'Le sens d’un mot',
    memo: [
      'Face à un mot inconnu, lis le **contexte**, les mots qui l’entourent.',
      'Un **mot polysémique** a plusieurs sens : le contexte ou le **dictionnaire** tranchent.',
    ],
    factId: 'l6-prog-strategies',
    faits: [
      'l6-prog-polysemie',
      ...l6('contexte', 'polysemie', 'dictionnaire', 'dictionnaire-1694'),
      ...MOTS_6E.map((m) => m.faitId),
      ...POLYSEMIE_6E.flat().map((e) => e.faitId),
    ],
    sens: sens(
      'histoire',
      'La première édition du Dictionnaire de l’Académie française a paru en 1694.',
      'l6-def-dictionnaire-1694',
    ),
    generate: sensDraft,
  }),
];
