import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import { aEcrire, aTrous, completer, ecritures, notion, qcm, saisie, segment, texte } from './grammaire-5e-outils.ts';
import { pickN } from './outils.ts';
import type { Fait } from './phrases.donnees.ts';
import {
  AUTRES_ECRITURES,
  PREFIXES,
  RADICAUX,
  REGULIERS,
  SENS_ORTHOGRAPHE_5E,
  VERBES_REGULIERS,
  faitOrthographe5e,
  type MotRegulier,
  type Prefixe,
  type Reflexe,
  type Regle,
} from './orthographe-5e.donnees.ts';

/**
 * Chapitre « Orthographe » (5e). Programme de français du cycle 4 (arrêté du 18 février 2026), cinquième :
 * dérivation et orthographe, mots de même radical, régularités orthographiques.
 */
const faits = (programme: string, ...ids: readonly string[]): readonly Fait[] =>
  [`v5-prog-${programme}`, ...ids].map(faitOrthographe5e);

const trou = (phrase: string) => phrase.replace('{}', '…');
const rempli = (phrase: string, mot: string) => phrase.replace('{}', mot);

// ───────────────────────── 1. Dérivation et orthographe ─────────────────────────

/** La règle de jonction, dite comme un geste à faire. */
const REGLES: Readonly<Record<Regle, string>> = {
  negation: 'Choisis « il- » devant l, « ir- » devant r, « im- » devant m, b, p, sinon « in- ».',
  'double-s': 'Ici, écris deux s après le préfixe pour garder le son « s ».',
  des: 'Devant une voyelle ou un h muet, écris le préfixe « dés- ».',
  liaison: 'Devant une voyelle, écris « ré- » avec un accent.',
};
const whyRegle = (r: Regle) => `${REGLES[r]} Vérifie ensuite chaque lettre du mot.`;
const etapesPrefixe = (r: Regle) => [
  'Sépare le préfixe et le mot de départ.',
  REGLES[r],
  'Écris les deux morceaux collés, sans changer les autres lettres.',
];
const justes = (p: Prefixe) => [p.mot, ...(AUTRES_ECRITURES[p.mot] ?? [])];
const consigne = (p: Prefixe) => `Ajoute le préfixe « ${p.ajout} » à « ${p.base} »`;
const NEGATIFS = PREFIXES.filter((p) => p.regle === 'negation');
const AUTRES = PREFIXES.filter((p) => p.regle !== 'negation');

function choisirEcriture(rng: Rng, banque: readonly Prefixe[], n: 2 | 3): QuestionDraft {
  const p = rng.pick(banque);
  return qcm(
    rng,
    p.mot,
    pickN(rng, p.fautes, n).map((f) => [f, whyRegle(p.regle)] as const),
    {
      prompt: `${consigne(p)}, puis choisis la bonne écriture.`,
      hint: 'La jonction des deux morceaux décide de l’écriture.',
      etapes: etapesPrefixe(p.regle),
    },
  );
}

function ecrirePrefixe(rng: Rng, banque: readonly Prefixe[]): QuestionDraft {
  const p = rng.pick(banque);
  return saisie(
    ecritures(...justes(p)),
    p.fautes.map((f) => [f, whyRegle(p.regle)] as const),
    {
      prompt: `${consigne(p)}, puis écris le mot obtenu.`,
      figure: texte([trou(p.phrase)], 'La phrase à compléter'),
      hint: 'Prononce le mot, puis vérifie les lettres à la jonction.',
      etapes: etapesPrefixe(p.regle),
    },
  );
}

function texteDerivation(rng: Rng): QuestionDraft {
  const choisis = [rng.pick(NEGATIFS), ...pickN(rng, AUTRES, 2)];
  return aTrous(
    choisis.map((p, i) => {
      const [avant = '', apres = ''] = p.phrase.split('{}');
      return segment(`(${i + 1}) ${avant}`, aEcrire('', ...justes(p)).blank, apres);
    }),
    {
      prompt: 'Complète le texte : forme chaque mot avec le préfixe et le mot indiqués.',
      figure: texte(
        choisis.map((p, i) => `(${i + 1}) « ${p.ajout} » + « ${p.base} »`),
        'Les morceaux à assembler',
      ),
      hint: 'Chaque préfixe a sa règle à la jonction.',
      etapes: ['Prends les morceaux dans l’ordre des trous.', 'Vérifie à chaque fois les lettres à la jonction.'],
    },
  );
}

function derivationDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return choisirEcriture(rng, NEGATIFS, 2);
    case 2:
      return choisirEcriture(rng, AUTRES, 3);
    case 3:
      return ecrirePrefixe(rng, NEGATIFS);
    case 4:
      return ecrirePrefixe(rng, AUTRES);
    default:
      return texteDerivation(rng);
  }
}

// ───────────────────────── 2. Mots de même radical ─────────────────────────

const WHY_FAMILLE = 'Compare avec un mot de la même famille : il fait entendre ou montre la lettre.';
const etapesFamille = (parent: string) => [
  `Lis « ${parent} » à voix haute et observe les lettres de son début.`,
  `Compare avec le mot de la phrase : garde la lettre que « ${parent} » te montre.`,
];

function choisirRadical(rng: Rng): QuestionDraft {
  const r = rng.pick(RADICAUX);
  return qcm(
    rng,
    r.mot,
    pickN(rng, r.fautes, 2).map((f) => [f, WHY_FAMILLE] as const),
    {
      prompt: `Choisis la bonne écriture : le mot manquant est de la famille du mot « ${r.parent} ».`,
      figure: texte([trou(r.phrase)], 'La phrase'),
      hint: 'Pense aux lettres que tu retrouves dans le mot de la famille.',
      etapes: etapesFamille(r.parent),
    },
  );
}

function motTemoin(rng: Rng): QuestionDraft {
  const r = rng.pick(RADICAUX);
  return qcm(
    rng,
    r.parent,
    r.intrus.map((x) => [x, 'Ce mot ressemble, mais il n’est pas de la même famille.'] as const),
    {
      prompt: `Choisis le mot qui aide à écrire « ${r.mot} » grâce à son radical.`,
      figure: texte([rempli(r.phrase, r.mot)], 'La phrase'),
      hint: 'Le bon mot a un sens lié et le même radical.',
      etapes: [
        `Cherche ce que veut dire « ${r.mot} » dans la phrase.`,
        'Cherche la proposition qui parle de la même chose et dont les premières lettres ressemblent.',
      ],
    },
  );
}

function ecrireRadical(rng: Rng): QuestionDraft {
  const r = rng.pick(RADICAUX);
  return saisie(
    ecritures(r.mot),
    r.fautes.map((f) => [f, WHY_FAMILLE] as const),
    {
      prompt: `Écris le mot manquant, de la famille du mot « ${r.parent} ».`,
      figure: texte([trou(r.phrase)], 'La phrase'),
      hint: 'Observe les lettres du mot de la famille avant la fin.',
      etapes: etapesFamille(r.parent),
    },
  );
}

/** Sans mot témoin : l'élève trouve lui-même la famille qui montre la lettre. */
function completerRadical(rng: Rng): QuestionDraft {
  const r = rng.pick(RADICAUX);
  return saisie(
    ecritures(r.mot),
    r.fautes.map((f) => [f, `Pense à « ${r.parent} », de la même famille : il montre la lettre.`] as const),
    {
      prompt: `Écris en entier le mot commencé : « ${r.masque} ».`,
      figure: texte([rempli(r.phrase, r.masque)], 'La phrase'),
      hint: 'Cherche toi-même un mot de la même famille : il montre la lettre cachée.',
      etapes: [`Pense à « ${r.parent} », un mot de la même famille.`, `Garde la lettre que « ${r.parent} » te montre.`],
    },
  );
}

function texteRadical(rng: Rng): QuestionDraft {
  const trois = pickN(rng, RADICAUX, 3);
  return aTrous(
    trois.map((r, i) => {
      const [avant = '', apres = ''] = r.phrase.split('{}');
      return segment(`(${i + 1}) ${avant}`, aEcrire('', r.mot).blank, apres);
    }),
    {
      prompt: 'Complète chaque phrase avec le mot français venu de la forme latine donnée.',
      figure: texte(
        trois.map((r, i) => `(${i + 1}) latin « ${r.latin} »`),
        'Les formes latines',
      ),
      hint: 'La forme latine garde une lettre que l’on n’entend pas toujours.',
      etapes: ['Lis la phrase et devine le mot français.', 'Compare avec la forme latine pour choisir les lettres.'],
    },
  );
}

function radicalDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return choisirRadical(rng);
    case 2:
      return motTemoin(rng);
    case 3:
      return ecrireRadical(rng);
    case 4:
      return completerRadical(rng);
    default:
      return texteRadical(rng);
  }
}

// ───────────────────────── 3. Régularités orthographiques ─────────────────────────

const REFLEXES: Readonly<Record<Reflexe, string>> = {
  cedille: 'une cédille sous le c, pour le son « s » devant a, o, u',
  'double-s': 'deux s entre deux voyelles, pour le son « s »',
  gu: 'un u après le g, pour le son dur devant e, i, y',
  ge: 'un e après le g, pour le son « j » devant a, o, u',
};
const WHY_REFLEXE: Readonly<Record<Reflexe, string>> = {
  cedille: 'Regarde le mot : il n’a pas de « ç », donc pas de cédille.',
  'double-s': 'Ce réflexe sert au son « s » entre deux voyelles écrit avec s.',
  gu: 'Ce réflexe garde le son dur du g devant e, i ou y.',
  ge: 'Ce réflexe donne le son « j » au g devant a, o ou u.',
};

/** La règle du son, dite comme un geste à faire. */
const REGLES_SON: Readonly<Record<Reflexe, string>> = {
  cedille: 'Pour le son « s » devant a, o, u, écris « ç ».',
  'double-s': 'Entre deux voyelles, écris deux s pour le son « s ».',
  gu: 'Pour le son dur devant e, i, y, ajoute un u après le g.',
  ge: 'Pour le son « j » devant a, o, u, ajoute un e après le g.',
};
const whyEcriture = (r: Reflexe) => `${REGLES_SON[r]} Vérifie aussi chaque lettre et chaque accent.`;
const etapesSon = (r: Reflexe) => ['Prononce le mot et repère le son difficile.', REGLES_SON[r]];
const ETAPES_TEXTE_SON = [
  'Prononce chaque mot et repère le son difficile.',
  'Regarde les lettres voisines : pense à « ç », « ss », « gu » ou « ge ».',
];

function choisirRegulier(rng: Rng): QuestionDraft {
  const m = rng.pick(REGULIERS);
  return qcm(
    rng,
    m.mot,
    m.fautes.map((f) => [f, whyEcriture(m.reflexe)] as const),
    {
      prompt: `Choisis l’écriture du mot qui désigne ${m.sens}.`,
      hint: 'Un même son peut s’écrire de plusieurs façons.',
      etapes: etapesSon(m.reflexe),
    },
  );
}

function nommerReflexe(rng: Rng): QuestionDraft {
  const m: MotRegulier = rng.pick(REGULIERS);
  return qcm(
    rng,
    REFLEXES[m.reflexe],
    (Object.keys(REFLEXES) as Reflexe[])
      .filter((r) => r !== m.reflexe)
      .map((r) => [REFLEXES[r], WHY_REFLEXE[r]] as const),
    {
      prompt: `Choisis le réflexe qui explique l’écriture de « ${m.mot} ».`,
      hint: 'Repère la lettre difficile et ce qui l’entoure.',
      etapes: ['Cherche dans le mot la lettre c, s ou g.', 'Observe les lettres placées avant et après.'],
    },
  );
}

function completerMot(rng: Rng): QuestionDraft {
  const m = rng.pick(REGULIERS);
  return saisie(
    ecritures(m.mot),
    m.fautes.map((f) => [f, whyEcriture(m.reflexe)] as const),
    {
      prompt: `Écris en entier le mot « ${m.masque} ».`,
      figure: texte([`Sens : ${m.sens}.`], 'La définition'),
      hint: 'Les points cachent les lettres du son difficile.',
      etapes: etapesSon(m.reflexe),
    },
  );
}

/** Le verbe seul, ou précédé de son sujet. */
const avecNous = (forme: string) => [forme, `nous ${forme}`];

function conjuguerNous(rng: Rng): QuestionDraft {
  const v = rng.pick(VERBES_REGULIERS);
  const sans = v.forme.replace('ç', 'c').replace('geons', 'gons');
  const why = 'Devant « o », cette écriture change le son : adapte la consonne.';
  return saisie(
    avecNous(v.forme),
    [
      [sans, why],
      [`nous ${sans}`, why],
      [v.infinitif, 'Conjugue le verbe avec « nous » au présent.'],
    ],
    {
      prompt: `Écris le verbe « ${v.infinitif} » au présent avec « nous ».`,
      figure: texte([`Nous … ${v.suite}.`], 'La phrase'),
      hint: 'La terminaison commence par un o : écoute le son de la consonne.',
      etapes: ['Trouve le radical et ajoute la terminaison de « nous ».', 'Garde le même son qu’à l’infinitif.'],
    },
  );
}

function texteRegularites(rng: Rng): QuestionDraft {
  const [a, b] = pickN(rng, REGULIERS, 2);
  const [v, w] = pickN(rng, VERBES_REGULIERS, 2);
  if (!a || !b || !v || !w) throw new RangeError('banque trop petite');
  return completer(
    [
      aEcrire(`(1) « ${a.masque} » :`, a.mot),
      aEcrire(`(2) « ${v.infinitif} », avec « nous » : nous`, ...avecNous(v.forme)),
      aEcrire(`(3) « ${b.masque} » :`, b.mot),
      aEcrire(`(4) « ${w.infinitif} », avec « nous » : nous`, ...avecNous(w.forme)),
    ],
    {
      prompt: 'Lis le carnet de bord, puis écris les mots et les verbes en entier.',
      figure: texte(
        [
          `Nous partons : nous (${v.infinitif}) ${v.suite}.`,
          `Sur le chemin, voici « ${a.masque} » : ${a.sens}.`,
          `Plus loin, voici « ${b.masque} » : ${b.sens}.`,
          `Le soir, nous (${w.infinitif}) ${w.suite}.`,
        ],
        'Le carnet de bord',
      ),
      hint: 'Pour chaque mot, repère le son puis la voyelle voisine.',
      etapes: ETAPES_TEXTE_SON,
    },
  );
}

function regularitesDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return choisirRegulier(rng);
    case 2:
      return nommerReflexe(rng);
    case 3:
      return completerMot(rng);
    case 4:
      return conjuguerNous(rng);
    default:
      return texteRegularites(rng);
  }
}

// ───────────────────────── Chapitre ─────────────────────────

export const F5_ORTHOGRAPHE: readonly Skill[] = [
  notion({
    id: 'f5-derivation-orthographe',
    title: 'Dérivation et orthographe',
    memo: [
      'La **dérivation** ajoute un préfixe ou un suffixe à un mot.',
      'Selon la première lettre, « in- » reste « in- » ou change : « inactif », « illisible », « impoli », « irréel ».',
      'Devant s, on double souvent ce s (« ressentir », « dessaler ») ; devant une voyelle, écris « ré- » ou « dés- ».',
    ],
    faits: faits(
      'derivation',
      'o5-in',
      'o5-in-l',
      'o5-in-bp',
      'o5-in-m',
      'o5-in-r',
      'o5-re-s',
      'o5-re-voyelle',
      'o5-de',
      'o5-de-voyelle',
      'o5-de-s',
      ...PREFIXES.map((p) => p.faitId),
    ),
    sens: [SENS_ORTHOGRAPHE_5E.derivation],
    generate: derivationDraft,
  }),
  notion({
    id: 'f5-memes-radicaux',
    title: 'Mots de même radical',
    memo: [
      'Des mots de même **radical** gardent souvent les mêmes lettres.',
      'Pour écrire « dent », pense à « dentiste » : le t apparaît.',
      'L’**étymologie** aide aussi : « doigt » garde le g du latin « digitus ».',
    ],
    faits: faits('radical', ...RADICAUX.flatMap((r) => [r.faitId, r.faitParent])),
    sens: [SENS_ORTHOGRAPHE_5E.radical],
    generate: radicalDraft,
  }),
  notion({
    id: 'f5-regularites-orthographiques',
    title: 'Régularités orthographiques',
    memo: [
      'Devant a, o, u, la **cédille** donne au c le son « s » : « leçon ».',
      'Entre deux voyelles, écris deux s pour le son « s » : « poisson ».',
      'Écris « gu » pour le son dur devant e ou i, et « ge » pour le son « j » devant a ou o.',
    ],
    faits: faits('regularites', 'o5-cedille', 'o5-s-double', 'o5-s-seul', 'o5-gu', 'o5-ge'),
    sens: [SENS_ORTHOGRAPHE_5E.regularites],
    generate: regularitesDraft,
  }),
];
