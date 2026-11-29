import { choice, num, traps as numTraps } from '../build.ts';
import { r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, Skill } from '../types.ts';
import {
  ADJECTIFS_ANIMES,
  ADJECTIFS_GN,
  FEMININS,
  FEMININS_DU_MEMO,
  NOMS_ANIMES,
  NOMS_SIMPLES,
  PHRASES_PLURIEL,
  PLURIELS_ALS,
  PLURIELS_AUX,
  PLURIELS_AUX_FREQUENTS,
  PLURIELS_DU_MEMO,
  PLURIELS_EAU,
  PLURIELS_OU_S,
  PLURIELS_OU_X,
  PLURIELS_S,
  SENS_ACCORDS,
  SUJETS,
  SUJETS_PARTICIPE,
  SUJETS_PARTICIPE_PIEGES,
  SUJETS_PIEGES,
  TERMINAISONS,
  VERBES_ER,
  VERBE_DU_MEMO,
  VERBES_ETRE,
  accorderParticipe,
  conjuguer,
  faitAccord,
  sourcesAccords,
  type Adjectif,
  type Feminin,
  type Genre,
  type Nombre,
  type NomSimple,
  type Personne,
  type Pluriel,
  type Regle,
  type SujetAccorde,
} from './accords.donnees.ts';
import { at, document, lowerFirst, pickN, textTraps } from './outils.ts';

/**
 * Chapitre « Les accords » (CM1). Programme de français du cycle 3 (BO du 17 avril 2025),
 * enseignement de la langue : « Acquérir l’orthographe grammaticale ».
 */
const programme = (id: string) =>
  `Programme de français du cycle 3 (BO du 17 avril 2025), CM1 — « ${faitAccord(id).citation} »`;

const maj = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** « Ligne 1 : [trou]. Ligne 2 : [trou]. » */
const lignesATrous = (answers: readonly string[]) => ({
  kind: 'cloze' as const,
  parts: [...answers.map((_, i) => `${i === 0 ? '' : '. '}Ligne ${i + 1} : `), '.'],
  blanks: answers.map((a) => ({ mode: 'text' as const, accepted: [a] })),
});

// ───────────────────────── Groupes nominaux ─────────────────────────

const GENRES: Record<Genre, string> = { m: 'masculin', f: 'féminin' };
const NOMBRES: Record<Nombre, string> = { sg: 'singulier', pl: 'pluriel' };
const un = (g: Genre) => (g === 'f' ? 'une' : 'un');
const le = (g: Genre, n: Nombre) => (n === 'pl' ? 'les' : g === 'f' ? 'la' : 'le');
const nomAu = (x: NomSimple, n: Nombre) => (n === 'pl' ? `${x.nom}s` : x.nom);
const groupeUn = (x: NomSimple, n: Nombre) => `${n === 'pl' ? 'des' : un(x.genre)} ${nomAu(x, n)}`;
const nomsDe = (g: Genre) => NOMS_SIMPLES.filter((x) => x.genre === g);
const accorderAdj = (a: Adjectif, g: Genre, n: Nombre) => `${a[g]}${n === 'pl' ? 's' : ''}`;

/** Les lettres à ajouter à un mot pour ce genre et ce nombre. */
const marques = (g: Genre, n: Nombre): string => {
  if (g === 'f') return n === 'pl' ? 'un e et un s' : 'un e';
  return n === 'pl' ? 'un s' : 'aucune lettre';
};

// ───────────────────────── 1. Genre et nombre ─────────────────────────

const CATEGORIES: readonly (readonly [Genre, Nombre])[] = [
  ['m', 'sg'],
  ['f', 'sg'],
  ['m', 'pl'],
  ['f', 'pl'],
];
const nomCategorie = (g: Genre, n: Nombre) => `${GENRES[g]} ${NOMBRES[n]}`;

function genreNombreDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      if (rng.int(0, 1) === 0) {
        const [a, b, c] = pickN(rng, NOMS_SIMPLES, 3) as [NomSimple, NomSimple, NomSimple];
        const bon = groupeUn(a, 'pl');
        const { answer, traps } = choice(
          rng,
          bon,
          [b, c].map((x) => ({
            label: groupeUn(x, 'sg'),
            why: `« ${un(x.genre)} » annonce une seule chose : c’est le singulier.`,
          })),
        );
        return {
          prompt: 'Quel groupe est au pluriel ?',
          answer,
          traps,
          hint: 'Cherche le groupe qui parle de plusieurs choses.',
          steps: [
            'Regarde le petit mot devant chaque nom.',
            'Cherche « des » : ce mot annonce plusieurs choses.',
            `Choisis : **${bon}**.`,
          ],
        };
      }
      const f = rng.pick(nomsDe('f'));
      const ms = pickN(rng, nomsDe('m'), 2);
      const bon = groupeUn(f, 'sg');
      const { answer, traps } = choice(
        rng,
        bon,
        ms.map((x) => ({ label: groupeUn(x, 'sg'), why: '« un » annonce un nom masculin.' })),
      );
      return {
        prompt: 'Quel groupe est au féminin ?',
        answer,
        traps,
        hint: 'Regarde le petit mot devant le nom.',
        steps: [
          'Regarde le petit mot devant chaque nom.',
          'Cherche « une » : ce mot annonce un nom féminin.',
          `Choisis : **${bon}**.`,
        ],
      };
    }
    case 2: {
      const x = rng.pick(NOMS_SIMPLES);
      const [g, n] = rng.pick(CATEGORIES.filter(([genre]) => genre === x.genre));
      const groupe = groupeUn(x, n);
      const bon = nomCategorie(g, n);
      const { answer, traps } = choice(
        rng,
        bon,
        CATEGORIES.filter(([cg, cn]) => nomCategorie(cg, cn) !== bon).map(([cg, cn]) => ({
          label: nomCategorie(cg, cn),
          why:
            cg !== g
              ? `Regarde le genre : on dit « ${groupeUn(x, 'sg')} ». Le nom est ${GENRES[g]}.`
              : `Regarde le déterminant : le groupe est au ${NOMBRES[n]}.`,
        })),
      );
      return {
        prompt: `Choisis la bonne réponse : « ${groupe} » est…`,
        answer,
        traps,
        hint: 'Demande-toi : dit-on « un » ou « une » ? Y en a-t-il un seul ?',
        steps: [
          `Mets le nom au singulier : « ${groupeUn(x, 'sg')} ».`,
          `Regarde « ${un(x.genre)} » : le nom est ${GENRES[g]}.`,
          n === 'pl'
            ? 'Compte : « des » annonce plusieurs choses, c’est le pluriel.'
            : `Compte : « ${un(g)} » annonce une seule chose, c’est le singulier.`,
          `Choisis : **${bon}**.`,
        ],
      };
    }
    case 3: {
      const x = rng.pick(NOMS_SIMPLES);
      const bon = `${x.nom}s`;
      const accepted = [bon, `des ${bon}`];
      return {
        prompt: `Écris au pluriel : « ${groupeUn(x, 'sg')} » → « des … »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [x.nom, 'Il manque la marque du pluriel : ajoute un s.'],
          [`des ${x.nom}`, 'Il manque la marque du pluriel : ajoute un s.'],
          [`${x.nom}x`, 'Ce nom suit la règle ordinaire : il prend un s.'],
          [`${x.nom.replace(/e$/, '')}ent`, '« -ent » est une marque des verbes, pas des noms.'],
        ]),
        hint: 'Quelle lettre ajoute-t-on le plus souvent à un nom au pluriel ?',
        steps: [
          'Remarque « des » : il y en a plusieurs.',
          'Ajoute un **s** à la fin du nom.',
          `Écris : **des ${bon}**.`,
        ],
      };
    }
    case 4: {
      const x = rng.pick(NOMS_SIMPLES);
      const bon = groupeUn(x, 'sg');
      const accepted = [bon];
      const autre = x.genre === 'f' ? 'un' : 'une';
      return {
        prompt: `Écris au singulier, avec « un » ou « une » : « des ${x.nom}s »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [`${autre} ${x.nom}`, `Le nom « ${x.nom} » est ${GENRES[x.genre]}.`],
          [`${un(x.genre)} ${x.nom}s`, 'Au singulier, il n’y en a qu’un : enlève le s.'],
          [x.nom, 'N’oublie pas le déterminant « un » ou « une ».'],
        ]),
        hint: 'Le mot « des » ne montre pas le genre. Dis le nom tout seul avec « un », puis avec « une ».',
        steps: [
          'Remarque que « des » ne montre pas le genre.',
          `Pense au nom « ${x.nom} » seul : il est ${GENRES[x.genre]}.`,
          'Enlève le s : il n’y en a qu’un.',
          `Écris : **${bon}**.`,
        ],
      };
    }
    default: {
      const [g, n] = rng.pick(CATEGORIES);
      const k = rng.int(1, 3);
      const bons = pickN(rng, nomsDe(g), k).map((x) => groupeUn(x, n));
      const autres = pickN(rng, NOMS_SIMPLES, NOMS_SIMPLES.length)
        .flatMap((x) =>
          CATEGORIES.filter(([cg, cn]) => cg === x.genre && !(cg === g && cn === n)).map(([, cn]) => [x, cn] as const),
        )
        .slice(0, 5 - k)
        .map(([x, cn]) => groupeUn(x, cn));
      const groupes = rng.shuffle([...bons, ...autres]);
      return {
        prompt: `Lis le texte. Combien de groupes nominaux sont au ${nomCategorie(g, n)} ?`,
        figure: document(
          'Ce que je trouve',
          groupes.map((x) => `Je trouve ${x}.`),
        ),
        answer: num(k),
        traps: numTraps(r(k), [
          [5, 'Tu as compté tous les groupes. Vérifie le genre et le nombre.'],
          [5 - k, 'Tu as compté les autres groupes. Relis la question.'],
          [k + 1, 'Tu en as un de trop : vérifie à la fois le genre et le nombre.'],
        ]),
        hint: 'Pour chaque ligne, trouve le genre, puis le nombre.',
        steps: [
          'Lis chaque ligne. Regarde le nom et le mot devant lui.',
          'Mets chaque nom au singulier : dit-on « un » ou « une » ?',
          `Relève les groupes au ${nomCategorie(g, n)} : ${bons.map((x) => `« ${x} »`).join(', ')}.`,
          `Compte ces groupes : **${k}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 2. Pluriels en -s, -x, -al / -aux ─────────────────────────

const regleDe = (p: Pluriel): string => {
  switch (p.type) {
    case 's':
      return p.s.endsWith('ou')
        ? `Ajoute un **s** : « ${p.s} » n’est pas dans les sept noms en -ou.`
        : 'Ajoute un **s** : c’est la marque ordinaire du pluriel.';
    case 'x':
      return p.fait === 'serie-ou'
        ? `Ajoute un **x** : « ${p.s} » est dans les sept noms en -ou.`
        : `Ajoute un **x** à « ${p.s} », qui finit par ${finEnEu(p.s)}.`;
    case 'aux':
      return `Remplace **-al** par **-aux** à la fin de « ${p.s} ».`;
    case 'als':
      return `Ajoute un **s** : « ${p.s} » est une exception en -al.`;
  }
};

const finEnEu = (mot: string): string => (mot.endsWith('eau') ? '-eau' : '-eu');

/** Un groupe de noms qui suivent la même règle, pour une seule bulle. */
const bulle = (consigne: string, mots: readonly string[]): string[] =>
  mots.length ? [`${consigne} : ${mots.join(', ')}.`] : [];

/** Méthode d'un texte à plusieurs noms : au plus deux bulles, les -x et -aux puis les -s. */
const reglesDuTexte = (liste: readonly Pluriel[]): string[] => {
  const x = liste.filter((p) => p.type === 'x').map((p) => p.s);
  const aux = liste.filter((p) => p.type === 'aux').map((p) => p.s);
  const s = liste.filter((p) => p.type === 's' || p.type === 'als').map((p) => p.s);
  const changent = [...bulle('Ajoute un x (-eau, -eu ou liste en -ou)', x), ...bulle('Remplace -al par -aux', aux)];
  return [
    ...(changent.length ? [changent.join(' ')] : []),
    ...bulle('Ajoute seulement un s (cas ordinaire ou exception)', s),
  ];
};

/** L'erreur la plus tentante pour ce nom. */
const fauxPluriel = (p: Pluriel): string => {
  switch (p.type) {
    case 's':
      return `${p.s}x`;
    case 'x':
      return `${p.s}s`;
    case 'aux':
      return `${p.s}s`;
    case 'als':
      return `${p.s.slice(0, -2)}aux`;
  }
};

const piegesPluriel = (p: Pluriel): (readonly [string, Rich])[] => {
  const faux: [string, Rich][] = [
    [p.s, 'Il manque la marque du pluriel.'],
    [fauxPluriel(p), regleDe(p)],
  ];
  if (p.type === 'aux')
    faux.push([`${p.s}x`, 'Le « l » disparaît : -al devient -aux.'], [`${p.s.slice(0, -2)}au`, 'Il manque le x.']);
  return faux.flatMap(([t, why]) => [[t, why] as const, [`des ${t}`, why] as const]);
};

function ecrirePluriel(p: Pluriel, hint: string): QuestionDraft {
  const accepted = [p.p, `des ${p.p}`];
  return {
    prompt: `Écris le pluriel : « un ${p.s} » → « des … »`,
    answer: { kind: 'text', accepted },
    traps: textTraps(accepted, piegesPluriel(p)),
    hint,
    steps: [`Regarde la fin du nom « ${p.s} ».`, regleDe(p), `Écris : **des ${p.p}**.`],
  };
}

const horsMemo = (liste: readonly Pluriel[]) => liste.filter((p) => !PLURIELS_DU_MEMO.includes(p.s));

/** Les noms en -aux fréquents s’écrivent au niveau 3, les autres au niveau 4. */
const auxDuNiveau = (rares: boolean) => PLURIELS_AUX.filter((p) => PLURIELS_AUX_FREQUENTS.includes(p.s) !== rares);

function plurielsDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick(horsMemo(rng.pick([PLURIELS_S, PLURIELS_EAU, PLURIELS_AUX])));
      const { answer, traps } = choice(rng, `des ${p.p}`, [
        { label: `des ${p.s}`, why: 'Il manque la marque du pluriel.' },
        { label: `des ${fauxPluriel(p)}`, why: regleDe(p) },
      ]);
      return {
        prompt: `Quel est le pluriel de « un ${p.s} » ?`,
        answer,
        traps,
        hint: 'Regarde la dernière ou les deux dernières lettres du nom.',
        steps: [`Regarde la fin du nom « ${p.s} ».`, regleDe(p), `Choisis : **des ${p.p}**.`],
      };
    }
    case 2: {
      const bon = rng.pick([...PLURIELS_OU_X, ...PLURIELS_EAU]);
      const { answer, traps } = choice(
        rng,
        bon.s,
        pickN(rng, PLURIELS_S, 3).map((x) => ({ label: x.s, why: `« ${x.s} » prend un s : des ${x.p}.` })),
      );
      return {
        prompt: 'Quel nom prend un « x » au pluriel ?',
        answer,
        traps,
        hint: 'Les noms en -eau, en -eu et quelques noms en -ou sont à surveiller.',
        steps: [
          'Regarde la fin de chaque nom proposé.',
          regleDe(bon),
          `Choisis : **${bon.s}**, qui donne « des ${bon.p} ».`,
        ],
      };
    }
    case 3:
      return ecrirePluriel(
        rng.pick(horsMemo(rng.pick([PLURIELS_S, PLURIELS_EAU, auxDuNiveau(false)]))),
        'Le nom finit-il par -al, par -eau, par -eu ? Sinon, pense à la règle ordinaire.',
      );
    case 4:
      return ecrirePluriel(
        rng.pick(horsMemo(rng.pick([PLURIELS_OU_X, PLURIELS_OU_S, PLURIELS_ALS, auxDuNiveau(true)]))),
        'Attention aux listes à part : quelques noms en -ou et en -al ne font pas comme les autres.',
      );
    default: {
      const tous = [...PLURIELS_AUX, ...PLURIELS_EAU, ...PLURIELS_OU_X, ...PLURIELS_OU_S, ...PLURIELS_ALS];
      const lignes = pickN(rng, PHRASES_PLURIEL, 4).map(([debut, mot, fin]) => {
        const p = tous.find((x) => x.s === mot);
        if (!p) throw new Error(`pluriel inconnu : ${mot}`);
        return { debut, fin, p };
      });
      return {
        prompt: 'Lis le texte. Écris au pluriel le nom entre parenthèses de chaque ligne.',
        figure: document(
          'Carnet de balade',
          lignes.map((l) => `${l.debut} (${l.p.s}) ${l.fin}`),
        ),
        answer: lignesATrous(lignes.map((l) => l.p.p)),
        hint: 'Regarde la fin de chaque nom : -al, -eau, -ou ? Pense aux listes à part.',
        steps: [
          'Regarde la fin de chaque nom entre parenthèses.',
          ...reglesDuTexte(lignes.map((l) => l.p)),
          `Écris : **${lignes.map((l) => l.p.p).join(', ')}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 3. Féminin des noms et des adjectifs ─────────────────────────

const REGLES_FEMININ: Record<Regle, string> = {
  e: 'Ajoute un **e** à la fin.',
  double: 'Écris deux fois la dernière lettre, puis ajoute un **e**.',
  ere: 'Remplace la fin -er par **-ère**.',
  euse: 'Remplace la fin du mot par **-euse**.',
  trice: 'Remplace la fin -teur par **-trice**.',
  ve: 'Remplace la lettre f par **-ve**.',
  special: 'Remplace la fin du mot : ce féminin s’apprend par cœur.',
};

const REGLES_DURES: readonly Regle[] = ['euse', 'trice', 've', 'special'];
const REGLES_SIMPLES: readonly Regle[] = ['e', 'double', 'ere'];
const femininDe = (m: string): Feminin => {
  const x = FEMININS.find((f) => f.m === m);
  if (!x) throw new Error(`féminin inconnu : ${m}`);
  return x;
};

const piegesFeminin = (x: Feminin): (readonly [string, Rich])[] => [
  [x.m, 'C’est le masculin : le mot doit changer.'],
  [`${x.m}e`, `Ajouter seulement un e ne suffit pas. ${REGLES_FEMININ[x.regle]}`],
  [`${x.f}s`, 'Tu as écrit un pluriel. On te demande un seul : pas de s.'],
];

function ecrireFeminin(x: Feminin): QuestionDraft {
  const accepted = x.nature === 'nom' ? [x.f, `une ${x.f}`] : [x.f];
  return {
    prompt: `Écris le féminin ${x.nature === 'nom' ? 'du nom' : 'de l’adjectif'} « ${x.m} ».`,
    answer: { kind: 'text', accepted },
    traps: textTraps(accepted, piegesFeminin(x)),
    hint: 'Regarde la fin du masculin. Puis pense au mot avec « une » ou « elle ».',
    steps: [`Pars du masculin « ${x.m} ».`, REGLES_FEMININ[x.regle], `Écris : **${x.f}**.`],
  };
}

const femininsHorsMemo = (regles: readonly Regle[]) =>
  FEMININS.filter((f) => regles.includes(f.regle) && !FEMININS_DU_MEMO.includes(f.m));

function femininDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const x = rng.pick(FEMININS.filter((f) => f.regle === 'e'));
      const { answer, traps } = choice(rng, x.f, [
        { label: x.m, why: 'C’est le masculin.' },
        { label: `${x.m}s`, why: 'Le s marque le pluriel, pas le féminin.' },
      ]);
      return {
        prompt: `Quel est le féminin de « ${x.m} » ?`,
        answer,
        traps,
        hint: 'Quelle lettre marque souvent le féminin ?',
        steps: [`Pars du masculin « ${x.m} ».`, REGLES_FEMININ.e, `Choisis : **${x.f}**.`],
      };
    }
    case 2: {
      const x = rng.pick(femininsHorsMemo(['double', 'ere', 'euse', 'trice']));
      const { answer, traps } = choice(rng, x.f, [
        { label: `${x.m}e`, why: REGLES_FEMININ[x.regle] },
        { label: x.m, why: 'C’est le masculin.' },
        { label: `${x.f}s`, why: 'C’est un pluriel : il y en a plusieurs.' },
      ]);
      return {
        prompt:
          x.nature === 'nom'
            ? `Choisis le mot bien écrit : « un ${x.m} » devient « une … » au féminin.`
            : `Choisis le féminin bien écrit de l’adjectif « ${x.m} ».`,
        answer,
        traps,
        hint: 'Regarde bien la fin du mot et compare chaque proposition.',
        steps: [`Pars du masculin « ${x.m} ».`, REGLES_FEMININ[x.regle], `Choisis : **${x.f}**.`],
      };
    }
    case 3:
      return ecrireFeminin(rng.pick(femininsHorsMemo(REGLES_SIMPLES)));
    case 4:
      return ecrireFeminin(rng.pick(femininsHorsMemo(REGLES_DURES)));
    default: {
      const adjectifs = pickN(rng, ADJECTIFS_ANIMES, 2);
      const paires = pickN(rng, NOMS_ANIMES, 2).map((nom, i) => ({
        nom: femininDe(nom),
        adj: femininDe(at(adjectifs, i)),
      }));
      return {
        prompt: 'Lis le texte. Réécris chaque phrase au féminin : écris le nom, puis l’adjectif.',
        figure: document(
          'Deux portraits',
          paires.map((p) => `Un ${p.nom.m} est ${p.adj.m}.`),
        ),
        answer: {
          kind: 'cloze',
          parts: ['Ligne 1 : une ', ' est ', '. Ligne 2 : une ', ' est ', '.'],
          blanks: paires.flatMap((p) => [p.nom.f, p.adj.f]).map((f) => ({ mode: 'text' as const, accepted: [f] })),
        },
        hint: 'Le nom change, et l’adjectif aussi : traite-les un par un.',
        steps: [
          'Mets au féminin le nom et aussi l’adjectif.',
          ...paires.map((p) => `Remplace : « ${p.nom.m} » → « ${p.nom.f} » ; « ${p.adj.m} » → « ${p.adj.f} ».`),
          `Écris : **${paires.map((p) => `Une ${p.nom.f} est ${p.adj.f}.`).join(' ')}**`,
        ],
      };
    }
  }
}

// ───────────────────────── 4. La chaîne d'accord dans le groupe nominal ─────────────────────────

const chercher = (nom: string) => `Cherche le nom noyau : « ${nom} ».`;

const avant = ADJECTIFS_GN.filter((a) => a.place === 'avant');
const apres = ADJECTIFS_GN.filter((a) => a.place === 'apres');

/** Les mots d'un groupe : déterminant, adjectif avant (facultatif), nom, adjectif après. */
const motsGn = (x: NomSimple, n: Nombre, a: Adjectif | undefined, b: Adjectif): string[] => [
  le(x.genre, n),
  ...(a ? [accorderAdj(a, x.genre, n)] : []),
  nomAu(x, n),
  accorderAdj(b, x.genre, n),
];

const autreCategorie = (rng: Rng, g: Genre, n: Nombre) =>
  rng.pick(CATEGORIES.filter(([cg, cn]) => cg !== g || cn !== n));

function accordGnDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const x = rng.pick(NOMS_SIMPLES);
      const a = rng.pick(apres);
      const adj = accorderAdj(a, x.genre, 'pl');
      const bon = `des ${x.nom}s ${adj}`;
      const { answer, traps } = choice(rng, bon, [
        { label: `des ${x.nom}s ${a[x.genre]}`, why: 'L’adjectif doit aussi prendre le s du pluriel.' },
        { label: `des ${x.nom} ${adj}`, why: 'Après « des », le nom prend la marque du pluriel.' },
      ]);
      return {
        prompt: `Le nom « ${x.nom} » est mis au pluriel. Quel groupe est bien accordé ?`,
        answer,
        traps,
        hint: 'Vérifie chaque mot : tous parlent-ils de plusieurs choses ?',
        steps: [
          chercher(x.nom),
          `Remarque : il est ${GENRES[x.genre]}, ici au pluriel.`,
          'Vérifie que chaque mot suit le nom.',
          `Choisis : **${bon}**.`,
        ],
      };
    }
    case 2: {
      const x = rng.pick(NOMS_SIMPLES);
      const a = rng.pick(avant);
      const g = x.genre;
      const autreG: Genre = g === 'm' ? 'f' : 'm';
      const bon = `les ${accorderAdj(a, g, 'pl')} ${x.nom}s`;
      const { answer, traps } = choice(rng, bon, [
        { label: `les ${a[g]} ${x.nom}s`, why: 'L’adjectif placé avant le nom s’accorde aussi : il manque son s.' },
        {
          label: `les ${accorderAdj(a, autreG, 'pl')} ${x.nom}s`,
          why: `Le nom « ${x.nom} » est ${GENRES[g]} : l’adjectif aussi.`,
        },
        { label: `les ${accorderAdj(a, g, 'pl')} ${x.nom}`, why: 'Le nom doit aussi être au pluriel.' },
      ]);
      return {
        prompt: `Quel groupe est le pluriel bien accordé de « ${le(g, 'sg')} ${a[g]} ${x.nom} » ?`,
        answer,
        traps,
        hint: 'Cherche le genre du nom, puis vérifie chaque mot un par un.',
        steps: [
          chercher(x.nom),
          `Remarque : il est ${GENRES[g]}, et on veut le pluriel.`,
          'Vérifie le déterminant, l’adjectif et le nom.',
          `Choisis : **${bon}**.`,
        ],
      };
    }
    case 3: {
      const x = rng.pick(NOMS_SIMPLES);
      const a = rng.pick(apres);
      const [, n] = rng.pick(CATEGORIES.filter(([g, cn]) => g === x.genre && !(g === 'm' && cn === 'sg')));
      const bon = accorderAdj(a, x.genre, n);
      const groupe = groupeUn(x, n);
      const accepted = [bon, `${groupe} ${bon}`];
      const why = `Le nom « ${nomAu(x, n)} » est ${nomCategorie(x.genre, n)} : l’adjectif doit l’être aussi.`;
      return {
        prompt: `Écris l’adjectif « ${a.m} » bien accordé : « ${groupe} … »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(
          accepted,
          [a.m, a.f, `${a.m}s`, `${a.f}s`].map((t) => [t, why] as const),
        ),
        hint: 'Trouve le genre et le nombre du nom. Ajoute les bonnes marques à l’adjectif.',
        steps: [
          chercher(nomAu(x, n)),
          `Remarque : il est ${nomCategorie(x.genre, n)}.`,
          `Ajoute à « ${a.m} » ${marques(x.genre, n)}.`,
          `Écris : **${groupe} ${bon}**.`,
        ],
      };
    }
    case 4: {
      const x = rng.pick(NOMS_SIMPLES);
      const [g, n] = autreCategorie(rng, x.genre, 'sg');
      // Le nouveau nom donne le genre et le nombre demandés.
      const cible = rng.pick(nomsDe(g).filter((y) => y.nom !== x.nom));
      const a = rng.pick(avant);
      const b = rng.pick(apres);
      const depart = motsGn(x, 'sg', a, b).join(' ');
      const mots = motsGn(cible, n, a, b);
      const bon = mots.join(' ');
      const accepted = [bon];
      const ancien = motsGn(x, 'sg', a, b);
      /** Une erreur par mot : on garde la forme de départ à une seule place. */
      const faux = [0, 1, 3].map(
        (i) =>
          [
            mots.map((m, j) => (i === j ? at(ancien, j) : m)).join(' '),
            `« ${at(ancien, i)} » ne s’accorde pas avec « ${nomAu(cible, n)} ».`,
          ] as const,
      );
      return {
        prompt: `Dans « ${depart} », remplace « ${x.nom} » par « ${nomAu(cible, n)} ». Écris tout le groupe.`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          ...faux,
          [
            `${at(ancien, 0)} ${at(ancien, 1)} ${nomAu(cible, n)} ${at(ancien, 3)}`,
            'Tout le groupe doit suivre le nom.',
          ],
        ]),
        hint: 'Cherche le genre et le nombre du nouveau nom. Puis change chaque mot, un par un.',
        steps: [
          chercher(nomAu(cible, n)),
          `Remarque : il est ${nomCategorie(g, n)}.`,
          'Mets le déterminant et les adjectifs comme le nom.',
          `Écris : **${bon}**.`,
        ],
      };
    }
    default: {
      const lignes = pickN(rng, NOMS_SIMPLES, 3).map((x) => {
        const a = rng.pick(avant);
        const b = rng.pick(apres);
        const juste = motsGn(x, 'pl', a, b);
        const faux = [le(x.genre, 'sg'), a.m, x.nom, b.m];
        // Une seule erreur par ligne, toujours visible : la forme du singulier au masculin.
        const i = rng.pick([0, 1, 2, 3].filter((k) => at(faux, k) !== at(juste, k)));
        const ecrit = juste.map((m, j) => (j === i ? at(faux, i) : m));
        return { juste: juste.join(' '), ecrit: ecrit.join(' '), nom: x };
      });
      return {
        prompt:
          'Lis le texte. Chaque ligne commence par un groupe au pluriel qui a une erreur. Réécris le groupe corrigé.',
        figure: document(
          'Brouillon à corriger',
          lignes.map((l) => `${maj(l.ecrit)} sont là.`),
        ),
        answer: lignesATrous(lignes.map((l) => l.juste)),
        hint: 'Trouve le nom noyau, son genre et son nombre. Puis contrôle les autres mots.',
        steps: [
          'Remarque « sont » : chaque groupe est au pluriel.',
          `Cherche le genre : ${lignes.map((l) => `« ${l.nom.nom} », ${GENRES[l.nom.genre]}`).join(' ; ')}.`,
          'Mets chaque mot au pluriel, avec le genre du nom.',
          `Écris : **${lignes.map((l) => l.juste).join(' ; ')}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 5. L'accord sujet-verbe ─────────────────────────

const MARQUES: Record<Personne, string> = {
  tu: 'Ajoute la terminaison **-es** avec « tu ».',
  il: 'Ajoute la terminaison **-e** avec « il » ou « elle ».',
  nous: 'Ajoute la terminaison **-ons** avec « nous ».',
  vous: 'Ajoute la terminaison **-ez** avec « vous ».',
  ils: 'Ajoute la terminaison **-ent** avec « ils » ou « elles ».',
};

/** Ce qu'il faut remarquer sur le sujet. */
const NOMBRE_DU_SUJET: Record<Personne, string> = {
  tu: 'Remarque : « tu », c’est la personne à qui on parle.',
  il: 'Remarque : il n’y en a qu’un, comme « il » ou « elle ».',
  nous: 'Remarque : « nous », c’est moi avec d’autres.',
  vous: 'Remarque : « vous », ce sont les personnes à qui on parle.',
  ils: 'Remarque : il y en a plusieurs, comme « ils » ou « elles ».',
};

/** La terminaison d'un texte à plusieurs lignes, en peu de mots. */
const TERMINAISON_COURTE: Record<Personne, string> = {
  tu: '-es avec « tu »',
  il: '-e pour un seul',
  nous: '-ons avec « nous »',
  vous: '-ez avec « vous »',
  ils: '-ent pour plusieurs',
};

const etapesSujet = (s: { readonly texte: string; readonly personne: Personne }, fin: string) => [
  `Cherche le sujet : « ${s.texte} ».`,
  NOMBRE_DU_SUJET[s.personne],
  MARQUES[s.personne],
  fin,
];

const PERSONNES: readonly Personne[] = ['tu', 'il', 'nous', 'vous', 'ils'];

const AVEC: Record<Personne, string> = {
  tu: '« tu »',
  il: '« il » ou « elle »',
  nous: '« nous »',
  vous: '« vous »',
  ils: '« ils » ou « elles »',
};

const piegesVerbe = (infinitif: string, bonne: Personne): (readonly [string, Rich])[] => [
  ...PERSONNES.filter((p) => p !== bonne).map(
    (p) => [conjuguer(infinitif, p), `La fin -${TERMINAISONS[p]} va avec ${AVEC[p]}. ${MARQUES[bonne]}`] as const,
  ),
  [infinitif, 'C’est l’infinitif : le verbe doit être conjugué.'],
];

function sujetVerbeDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const s = rng.pick(SUJETS.filter((x) => x.personne === 'il' || x.personne === 'ils'));
      const v = rng.pick(VERBES_ER);
      const bon = conjuguer(v, s.personne);
      const { answer, traps } = choice(
        rng,
        bon,
        (['il', 'ils', 'tu'] as const)
          .filter((p) => p !== s.personne)
          .map((p) => ({ label: conjuguer(v, p), why: MARQUES[s.personne] })),
      );
      return {
        prompt: `Choisis le verbe bien accordé : « ${s.texte} … » (${v}, au présent)`,
        answer,
        traps,
        hint: 'Le sujet désigne-t-il une seule personne ou plusieurs ?',
        steps: etapesSujet(s, `Choisis : **${s.texte} ${bon}**.`),
      };
    }
    case 2: {
      const v = rng.pick(VERBES_ER);
      const choisis = pickN(rng, PERSONNES, 3).map((p) => rng.pick(SUJETS.filter((s) => s.personne === p)));
      const formes = choisis.map((s) => conjuguer(v, s.personne));
      let droite = rng.shuffle(formes);
      if (droite.every((f, i) => f === formes[i])) droite = [...droite.slice(1), at(droite, 0)];
      return {
        prompt: `Associe chaque sujet (${choisis.map((s) => s.texte).join(', ')}) à la bonne forme du verbe « ${v} » au présent.`,
        answer: {
          kind: 'match',
          left: choisis.map((s) => s.texte),
          right: droite,
          pairs: formes.map((f) => droite.indexOf(f)),
        },
        hint: 'Commence par « nous », « vous » ou « tu » s’ils sont là : leur terminaison se reconnaît vite.',
        steps: [
          'Lis chaque sujet. Compte : un seul ou plusieurs ?',
          `Cherche la fin : ${choisis.map((s) => `« ${s.texte} » avec -${TERMINAISONS[s.personne]}`).join(' ; ')}.`,
          `Associe : **${choisis.map((s, i) => `${s.texte} ${at(formes, i)}`).join(' ; ')}**.`,
        ],
      };
    }
    case 3: {
      const s = rng.pick(SUJETS);
      const v = rng.pick(VERBES_ER.filter((x) => x !== VERBE_DU_MEMO));
      const bon = conjuguer(v, s.personne);
      const accepted = [bon, `${s.texte} ${bon}`, `${s.texte} ${bon} dans la cour`, `${s.texte} ${bon} dans la cour.`];
      return {
        prompt: `Écris le verbe « ${v} » au présent : « ${s.texte} … dans la cour. »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, piegesVerbe(v, s.personne)),
        hint: 'Repère le sujet, puis rappelle-toi la terminaison qui va avec lui.',
        steps: etapesSujet(s, `Écris : **${s.texte} ${bon} dans la cour.**`),
      };
    }
    case 4: {
      const x = rng.pick(SUJETS_PIEGES);
      const bon = conjuguer(x.infinitif, x.personne);
      const accepted = [bon];
      return {
        prompt: `Attention, piège ! Écris le verbe « ${x.infinitif} » au présent : « ${x.debut} … ${x.fin}. »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [conjuguer(x.infinitif, x.fausse), `${x.raison} ${MARQUES[x.personne]}`],
          ...piegesVerbe(x.infinitif, x.personne),
        ]),
        hint: 'Demande-toi « qui est-ce qui ? » avant le verbe. Le mot juste à côté n’est pas toujours le sujet.',
        steps: [
          'Cherche le sujet avec « qui est-ce qui ? ».',
          `Lis bien. ${x.raison}`,
          MARQUES[x.personne],
          `Écris : **${x.debut} ${bon} ${x.fin}.**`,
        ],
      };
    }
    default: {
      const lignes = pickN(rng, SUJETS_PIEGES, 3);
      const justes = lignes.map((x) => conjuguer(x.infinitif, x.personne));
      return {
        prompt: 'Lis le texte. Le verbe de chaque ligne est mal accordé. Écris-le correctement, au présent.',
        figure: document(
          'Texte à corriger',
          lignes.map((x) => `${x.debut} ${conjuguer(x.infinitif, x.fausse)} ${x.fin}.`),
        ),
        answer: lignesATrous(justes),
        hint: 'Sur chaque ligne, cherche d’abord le sujet. Compte : un seul ou plusieurs ?',
        steps: [
          'Cherche le sujet de chaque ligne : « qui est-ce qui ? ».',
          `Compte : ${lignes.map((x) => x.qui).join(' ; ')}.`,
          `Ajoute la bonne fin : ${[...new Set(lignes.map((x) => TERMINAISON_COURTE[x.personne]))].join(' ; ')}.`,
          `Écris : **${justes.join(', ')}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 6. Le participe passé avec être ─────────────────────────

const auxiliaire = (n: Nombre) => (n === 'pl' ? 'sont' : 'est');
const analyse = (s: SujetAccorde) => `« ${s.texte} » est ${nomCategorie(s.genre, s.nombre)}.`;

/** Les quatre bulles d'un participe passé : le sujet, son genre et son nombre, les lettres, la réponse. */
const etapesParticipe = (s: SujetAccorde, participe: string, fin: string) => [
  s.raison ? `Cherche qui commande le verbe. ${s.raison}` : `Cherche le sujet : « ${s.texte} ».`,
  `Trouve son genre et son nombre : ${nomCategorie(s.genre, s.nombre)}.`,
  s.genre === 'm' && s.nombre === 'sg'
    ? `Garde « ${participe} » : n’ajoute aucune lettre.`
    : `Ajoute à « ${participe} » ${marques(s.genre, s.nombre)}.`,
  fin,
];

const formes = (participe: string) =>
  CATEGORIES.map(([genre, nombre]) => ({ genre, nombre, mot: accorderParticipe(participe, { genre, nombre }) }));

const piegesParticipe = (participe: string, s: SujetAccorde): (readonly [string, Rich])[] =>
  formes(participe)
    .filter((f) => f.genre !== s.genre || f.nombre !== s.nombre)
    .map((f) => [f.mot, `${analyse(s)} « ${f.mot} » serait ${nomCategorie(f.genre, f.nombre)}.`] as const);

function qcmParticipe(rng: Rng, nbFaux: number): QuestionDraft {
  const s = rng.pick(SUJETS_PARTICIPE);
  const v = rng.pick(VERBES_ETRE);
  const bon = accorderParticipe(v.participe, s);
  const { answer, traps } = choice(
    rng,
    bon,
    pickN(rng, piegesParticipe(v.participe, s), nbFaux).map(([label, why]) => ({ label, why })),
  );
  return {
    prompt:
      nbFaux === 2
        ? `Choisis la bonne écriture : « ${s.texte} ${auxiliaire(s.nombre)} … ${v.fin}. »`
        : `Choisis la seule écriture juste : « ${s.texte} ${auxiliaire(s.nombre)} … ${v.fin}. » (${v.infinitif})`,
    answer,
    traps,
    hint: 'Regarde le sujet : masculin ou féminin ? Un seul ou plusieurs ?',
    steps: etapesParticipe(s, v.participe, `Choisis : **${bon}**.`),
  };
}

function participeDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return qcmParticipe(rng, 2);
    case 2:
      return qcmParticipe(rng, 3);
    case 3:
    case 4: {
      const s = rng.pick(level === 3 ? SUJETS_PARTICIPE : SUJETS_PARTICIPE_PIEGES);
      const v = rng.pick(VERBES_ETRE);
      const bon = accorderParticipe(v.participe, s);
      const aux = auxiliaire(s.nombre);
      const phrase = `${s.texte} ${aux} ${bon} ${v.fin}`;
      const accepted = [bon, `${aux} ${bon}`, `${s.texte} ${aux} ${bon}`, phrase, `${phrase}.`];
      return {
        prompt: `Écris le participe passé de « ${v.infinitif} » : « ${s.texte} ${aux} … ${v.fin}. »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          ...piegesParticipe(v.participe, s),
          [v.infinitif, 'C’est l’infinitif : il faut le participe passé.'],
        ]),
        hint:
          level === 4
            ? 'Cherche le nom noyau, ou les deux noms. Le nom près du verbe peut tromper.'
            : 'Cherche le sujet. Pense à son genre et à son nombre.',
        steps: etapesParticipe(s, v.participe, `Écris : **${s.texte} ${aux} ${bon}**.`),
      };
    }
    default: {
      const sujetsTires = pickN(rng, SUJETS_PARTICIPE_PIEGES, 3);
      const verbes = pickN(rng, VERBES_ETRE, 3);
      const lignes = sujetsTires.map((s, i) => {
        const v = at(verbes, i);
        return { s, v, aux: auxiliaire(s.nombre), pp: accorderParticipe(v.participe, s) };
      });
      return {
        prompt:
          'Lis le texte. Mets chaque ligne au passé composé : écris « est » ou « sont », puis le participe passé.',
        figure: document(
          'Journal de la sortie',
          lignes.map((l) => `Hier, ${lowerFirst(l.s.texte)} … … (${l.v.infinitif}) ${l.v.fin}.`),
        ),
        answer: {
          kind: 'cloze',
          parts: ['Ligne 1 : ', ' ', '. Ligne 2 : ', ' ', '. Ligne 3 : ', ' ', '.'],
          blanks: lignes.flatMap((l) => [l.aux, l.pp]).map((a) => ({ mode: 'text' as const, accepted: [a] })),
        },
        hint: 'Le sujet commande deux choses : l’auxiliaire et la fin du participe passé.',
        steps: [
          'Écris « est » pour un seul, « sont » pour plusieurs.',
          `Cherche qui commande : ${lignes.map((l, i) => `ligne ${i + 1}, ${l.s.noyau ?? l.s.texte}, ${nomCategorie(l.s.genre, l.s.nombre)}`).join(' ; ')}.`,
          'Ajoute au participe un e au féminin, un s au pluriel.',
          `Écris : **${lignes.map((l) => `${l.aux} ${l.pp}`).join(', ')}**.`,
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
  lesson: { memo: n.memo, source: programme(n.factId), sources: sourcesAccords(n.factId, ...n.faits) },
  generate: n.generate,
});

const faitsDe = (list: readonly { readonly fait: string }[]) => list.map((x) => x.fait);

export const FCM1_ACCORDS: readonly Skill[] = [
  skill({
    id: 'fcm1-genre-nombre',
    title: 'Le genre et le nombre',
    memo: [
      'Un nom a un **genre** : **masculin** (un vélo) ou **féminin** (une barque).',
      'Il a aussi un **nombre** : **singulier** (un vélo) ou **pluriel** (des vélos).',
      'Le plus souvent, au pluriel, le nom prend un s.',
    ],
    factId: 'variations',
    faits: ['regulieres', 'genres', 'marque-s'],
    sens: SENS_ACCORDS.genreNombre,
    generate: genreNombreDraft,
  }),
  skill({
    id: 'fcm1-pluriels',
    title: 'Les pluriels en -s, -x et -aux',
    memo: [
      'Au **pluriel**, un nom prend souvent un s ; en -eau ou -eu, souvent un x.',
      'Sept noms en -ou prennent un x : bijou, caillou, chou, genou, hibou, joujou, pou.',
      'Un nom en -al finit souvent en -aux (un bocal, des bocaux) ; bal prend un s.',
    ],
    factId: 'pluriels',
    faits: ['marque-s', 'serie-ou', ...faitsDe([...PLURIELS_EAU, ...PLURIELS_AUX, ...PLURIELS_ALS])],
    sens: SENS_ACCORDS.pluriels,
    generate: plurielsDraft,
  }),
  skill({
    id: 'fcm1-feminin',
    title: 'Le féminin des noms et des adjectifs',
    memo: [
      'Au **féminin**, on ajoute souvent un e : un marchand, une marchande.',
      'Parfois la fin change : lion, lionne ; écolier, écolière ; danseur, danseuse ; acteur, actrice.',
      'Certains féminins sont à retenir : beau devient belle.',
    ],
    factId: 'marques-feminin',
    faits: ['terminaisons-feminin', ...faitsDe(FEMININS)],
    sens: SENS_ACCORDS.feminin,
    generate: femininDraft,
  }),
  skill({
    id: 'fcm1-accord-gn',
    title: 'La chaîne d’accord dans le groupe nominal',
    memo: [
      'Dans le **groupe nominal**, le **nom noyau** donne son genre et son nombre.',
      'La **chaîne d’accord** relie le déterminant, l’adjectif et le nom : « les petites barques vertes ».',
    ],
    factId: 'donneur',
    faits: ['transformer', 'regulieres', 'accord-adjectif', 'accord-determinant'],
    sens: SENS_ACCORDS.accordGn,
    generate: accordGnDraft,
  }),
  skill({
    id: 'fcm1-accord-sujet-verbe',
    title: 'L’accord du sujet et du verbe',
    memo: [
      'Le **verbe** s’accorde avec son **sujet** : demande « qui est-ce qui ? ».',
      'Observe au présent : je chante, tu chantes, il chante ; nous chantons, vous chantez, ils chantent.',
      'Dans « le sac des filles tombe », le **nom noyau** « sac » commande.',
    ],
    factId: 'sujet-noyau',
    faits: ['accord-verbe', 'marque-ent', 'present-chanter'],
    sens: SENS_ACCORDS.sujetVerbe,
    generate: sujetVerbeDraft,
  }),
  skill({
    id: 'fcm1-participe-etre',
    title: 'Le participe passé avec être',
    memo: [
      'Au **passé composé**, il y a l’**auxiliaire**, puis le **participe passé**.',
      'Avec être, le participe s’accorde avec le sujet : e au féminin, s au pluriel.',
      'Il est descendu, elle est descendue ; ils sont descendus, elles sont descendues.',
    ],
    factId: 'participe-etre',
    faits: ['temps-composes'],
    sens: SENS_ACCORDS.participe,
    generate: participeDraft,
  }),
];
