import { choice, type Option } from '../build.ts';
import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, Skill } from '../types.ts';
import { at, avecOuSansAccents, document, pickN } from './outils.ts';
import { dansLOrdre, deuxParDeux, ecrire, initiale, parLignes, relier } from './vocabulaire.ts';
import {
  EXPRESSIONS,
  FAMILLES,
  FAITS_AUTRES_REPONSES,
  FAITS_PREFIXES,
  FAUX_PREFIXES,
  FEMININS,
  GROUPES,
  PAIRES,
  PREFIXES,
  SENS_PREFIXE,
  SENS_VOCABULAIRE_CM2,
  SUFFIXES,
  faitVocabulaireCm2,
  sourcesVocabulaireCm2,
  type Expression,
  type Famille,
  type Groupe,
  type Intrus,
  type Membre,
  type Paire,
  type Prefixe,
  type Prefixe_,
  type Suffixe,
} from './vocabulaire-cm2.donnees.ts';

/**
 * Chapitre « Vocabulaire » (CM2). Programme de français du cycle 3 (BO du 17 avril 2025), vocabulaire :
 * « Approfondir les relations morphologiques et sémantiques entre les mots ».
 */
/** Citations tirées des principes communs au cycle (et non des objectifs du cours moyen). */
const PRINCIPES_DU_CYCLE = ['v2-prog-generique', 'v2-prog-expressions'];
const programme = (id: string) =>
  `Programme de français du cycle 3 (BO du 17 avril 2025), ${PRINCIPES_DU_CYCLE.includes(id) ? 'points de vigilance du cycle' : 'cours moyen'} — « ${faitVocabulaireCm2(id).citation} »`;

/** Au plus `n` éléments tirés au hasard, jamais deux « confondables » ensemble. */
function sansDoublon<T>(rng: Rng, items: readonly T[], n: number, confondus: (a: T, b: T) => boolean): T[] {
  const choisis: T[] = [];
  for (const x of rng.shuffle(items)) {
    if (choisis.length < n && !choisis.some((y) => confondus(x, y))) choisis.push(x);
  }
  return choisis;
}

/** Les accents et la cédille ne sont pas la notion travaillée : l'écriture sans eux est acceptée. */
const ecritures = (mots: readonly string[]) => [...new Set(mots.flatMap(avecOuSansAccents))];

/** Texte à compléter : un mot à écrire sur chaque ligne. */
function texteAEcrire(
  q: { prompt: string; titre: string; hint: string; steps: readonly Rich[] },
  lignes: readonly { readonly texte: string; readonly bon: string }[],
): QuestionDraft {
  return {
    prompt: q.prompt,
    figure: document(
      q.titre,
      lignes.map((l) => l.texte),
    ),
    answer: {
      kind: 'cloze',
      parts: [...lignes.map((_, i) => `${i === 0 ? '' : '. '}Ligne ${i + 1} : `), '.'],
      blanks: lignes.map((l) => ({ mode: 'text' as const, accepted: ecritures([l.bon]) })),
    },
    hint: q.hint,
    steps: [...q.steps, `Écris dans l’ordre : **${lignes.map((l) => l.bon).join(', ')}**.`],
  };
}

/** Association : la méthode, puis les paires données deux par deux (3 ou 4 bulles au total). */
function associerParBulles(
  rng: Rng,
  prompt: string,
  paires: readonly (readonly [string, string])[],
  hint: string,
  methode: Rich,
): QuestionDraft {
  const bulles: Rich[] = [];
  for (let i = 0; i < paires.length; i += 2) {
    const debut = i === 0 ? 'Relie d’abord' : i + 2 >= paires.length ? 'Relie enfin' : 'Relie ensuite';
    const lot = paires.slice(i, i + 2).map(([a, b]) => `${a} → ${b}`);
    bulles.push(`${debut} : **${lot.join(' ; ')}**.`);
  }
  return relier(rng, prompt, paires, hint, [methode, ...bulles]);
}

// ───────────────────────── 1. Familles de mots ─────────────────────────

interface Parent {
  readonly famille: Famille;
  readonly membre: Membre;
}
const PARENTS: readonly Parent[] = FAMILLES.flatMap((famille) =>
  famille.membres.map((membre) => ({ famille, membre })),
);
const AVEC_INTRUS = FAMILLES.filter((f) => f.intrus !== undefined);
const lien = ({ famille, membre }: Parent) => `« ${membre.mot} » est de la famille de « ${famille.base} ».`;

const intrusDe = (f: Famille): Intrus => {
  if (!f.intrus) throw new RangeError(`famille sans intrus : ${f.base}`);
  return f.intrus;
};

function trouverParent(rng: Rng, n: 3 | 4): QuestionDraft {
  const famille = rng.pick(n === 4 ? AVEC_INTRUS : FAMILLES);
  const membre = rng.pick(famille.membres);
  const etrangers: Option[] = pickN(
    rng,
    PARENTS.filter((p) => p.famille !== famille),
    n - 1,
  ).map((p) => ({ label: p.membre.mot, why: `${lien(p)} C’est une autre famille.` }));
  const autres: Option[] =
    n === 4 ? [{ label: intrusDe(famille).mot, why: intrusDe(famille).pourquoi }, ...etrangers.slice(0, 2)] : etrangers;
  const { answer, traps } = choice(rng, membre.mot, autres);
  return {
    prompt: `Quel mot est de la même famille que « ${famille.base} » ?`,
    answer,
    traps,
    hint: 'Cherche un mot dont le sens est lié. Se ressembler ne suffit pas.',
    steps: [
      `Cherche un mot de la **famille de mots** de « ${famille.base} ».`,
      `Retiens ceci : ${lien({ famille, membre })}`,
      n === 4 ? `Retiens aussi : ${intrusDe(famille).pourquoi}` : 'Écarte les mots qui ont un autre sens.',
      `Choisis donc **${membre.mot}**.`,
    ],
  };
}

function ecrireBase({ famille, membre }: Parent): QuestionDraft {
  const pieges: (readonly [string, string])[] = [
    [membre.mot, 'Tu as recopié le mot. Cherche le mot simple caché dedans.'],
    ...famille.membres
      .filter((m) => m !== membre)
      .map((m) => [m.mot, `« ${m.mot} » est de la famille, mais ce n’est pas le mot simple.`] as const),
    ...(famille.intrus ? [[famille.intrus.mot, famille.intrus.pourquoi] as const] : []),
    ...(membre.mot === 'reboiser' || membre.mot === 'déboisement'
      ? [['boiser', 'Va plus loin : quel mot encore plus court reconnais-tu ?'] as const]
      : []),
  ];
  if (membre.mot === 'déboisement')
    pieges.push(['déboiser', 'Va plus loin : quel mot encore plus court reconnais-tu ?']);
  if (membre.mot === 'floral') pieges.push(['flore', '« Flore » est un autre mot. Le mot simple ici est « fleur ».']);
  const aussi = membre.aussi ?? [];
  const autreReponse = aussi.map((mot) => ` Le verbe « ${mot} » est aussi accepté.`).join('');
  return ecrire([famille.base, ...aussi], pieges, {
    prompt: `Écris le mot simple de la famille de « ${membre.mot} ».`,
    hint: 'Enlève ce qui est ajouté au début ou à la fin. Le radical peut changer un peu.',
    steps: [
      `Cherche le **mot simple** caché dans « ${membre.mot} ».`,
      'Enlève ce qui est ajouté au début ou à la fin.',
      membre.visible
        ? 'Vérifie que les deux mots ont un sens lié.'
        : 'Pense au sens, car le **radical** peut changer un peu.',
      `Écris donc **${famille.base}**.${autreReponse}`,
    ],
  });
}

function associerFamilles(rng: Rng, n: 3 | 5): QuestionDraft {
  const choisis = pickN(rng, FAMILLES, n).map((famille) => ({ famille, membre: rng.pick(famille.membres) }));
  return associerParBulles(
    rng,
    `Associe chaque mot (${choisis.map((p) => p.membre.mot).join(', ')}) au mot simple de sa famille.`,
    choisis.map((p) => [p.membre.mot, p.famille.base]),
    'Commence par les mots où le mot simple se voit bien.',
    'Cherche dans chaque mot le **mot simple** qui a un sens lié.',
  );
}

function enqueteFamilles(rng: Rng): QuestionDraft {
  const [a, b] = pickN(rng, AVEC_INTRUS, 2) as [Famille, Famille];
  const options = [`famille de « ${a.base} »`, `famille de « ${b.base} »`, 'aucune des deux'];
  const deA = pickN(rng, a.membres, 2);
  const deB = pickN(rng, b.membres, 1);
  const lignes = rng.shuffle([
    ...deA.map((membre) => ({ phrase: membre.phrase, correct: 0 })),
    ...deB.map((membre) => ({ phrase: membre.phrase, correct: 1 })),
    { phrase: intrusDe(a).phrase, correct: 2 },
  ]);
  const ranger = (f: Famille, membres: readonly Membre[]) =>
    `Range avec « ${f.base} » : ${membres.map((m) => m.mot).join(', ')}.`;
  return {
    prompt: `Lis le texte. Choisis la famille de chaque mot entre guillemets : « ${a.base} », « ${b.base} » ou aucune.`,
    figure: document(
      'L’enquête des familles',
      lignes.map((l) => l.phrase),
    ),
    answer: {
      kind: 'cloze',
      parts: [...lignes.map((_, i) => `${i === 0 ? '' : '. '}Ligne ${i + 1} : `), '.'],
      blanks: lignes.map((l) => ({ mode: 'list' as const, options, correct: l.correct })),
    },
    hint: 'Pour chaque mot, demande-toi si son sens est lié au mot simple.',
    steps: [
      `${ranger(a, deA)} ${ranger(b, deB)}`,
      'Vérifie à chaque fois que le sens est bien lié.',
      `Retiens ceci : ${intrusDe(a).pourquoi}`,
      dansLOrdre(lignes.map((l) => options[l.correct] ?? '')),
    ],
  };
}

function familleDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return trouverParent(rng, 3);
    case 2:
      return rng.int(0, 1) === 0 ? trouverParent(rng, 4) : associerFamilles(rng, 3);
    case 3:
      return ecrireBase(rng.pick(PARENTS.filter((p) => p.membre.visible)));
    case 4:
      return rng.int(0, 1) === 0
        ? ecrireBase(rng.pick(PARENTS.filter((p) => !p.membre.visible)))
        : associerFamilles(rng, 5);
    default:
      return enqueteFamilles(rng);
  }
}

// ───────────────────────── 2. Préfixes ─────────────────────────

const decoupePrefixe = (p: Prefixe_) => `« ${p.mot} », c’est « ${p.prefixe} » + « ${p.base} » : ${p.definition}.`;
const retenirSens = (mot: string, definition: string) => `Retiens : « ${mot} » veut dire : ${definition}.`;
const lettresDe = (forme: string) => forme.replace('-', '');
const negatif = (p: Prefixe) => p === 'in-' || p === 'im-';
const TOUS_PREFIXES: readonly Prefixe[] = ['re-', 'dé-', 'in-', 'im-'];
const regleDe = (p: Prefixe) =>
  p === 'im-'
    ? 'Regarde la première lettre : devant « m », « b » ou « p », « in- » devient « im- ».'
    : `Retiens : « ${p} » veut dire : ${SENS_PREFIXE[p]}.`;

function sensPrefixe(rng: Rng): QuestionDraft {
  const p = rng.pick(PREFIXES);
  const autre = p.prefixe === 're-' ? SENS_PREFIXE['dé-'] : SENS_PREFIXE['re-'];
  const { answer, traps } = choice(rng, SENS_PREFIXE[p.prefixe], [
    { label: 'avant', why: `« ${p.prefixe} » ne veut pas dire « avant ». Compare les deux mots.` },
    { label: autre, why: `Ce n’est pas le sens de « ${p.prefixe} » dans « ${p.mot} ».` },
  ]);
  return {
    prompt: `Dans « ${p.mot} », formé sur « ${p.base} », que veut dire « ${p.prefixe} » ?`,
    answer,
    traps,
    hint: `Compare « ${p.base} » et « ${p.mot} ». Qu’est-ce qui change dans le sens ?`,
    steps: [
      `Compare « ${p.base} » et « ${p.mot} ».`,
      `Repère le **préfixe** « ${p.prefixe} », placé au début.`,
      retenirSens(p.mot, p.definition),
      `Choisis donc **${SENS_PREFIXE[p.prefixe]}**.`,
    ],
  };
}

function choisirPrefixe(rng: Rng): QuestionDraft {
  const p = rng.pick(PREFIXES);
  const { answer, traps } = choice(
    rng,
    p.prefixe,
    TOUS_PREFIXES.filter((x) => x !== p.prefixe).map((x) => ({
      label: x,
      why: `Avec « ${x} », tu n’obtiens pas le bon mot. On dit « ${p.mot} ».`,
    })),
  );
  return {
    prompt: `Quel préfixe ajoutes-tu à « ${p.base} » pour obtenir ce sens : ${p.definition} ?`,
    answer,
    traps,
    hint: 'Essaie chaque préfixe à voix haute. Lequel donne un vrai mot avec ce sens ?',
    steps: [
      `Lis le sens demandé : ${p.definition}.`,
      regleDe(p.prefixe),
      `Essaie : « ${p.prefixe} » + « ${p.base} » donne « ${p.mot} ».`,
      `Choisis donc **${p.prefixe}**.`,
    ],
  };
}

function fauxPrefixe(rng: Rng): QuestionDraft {
  const faux = rng.pick(FAUX_PREFIXES);
  const prefixe: Prefixe = faux.mot === 'reptile' ? 're-' : faux.mot === 'image' ? 'im-' : 'in-';
  const vrais = pickN(
    rng,
    PREFIXES.filter((p) => p.prefixe === prefixe),
    3,
  );
  const { answer, traps } = choice(
    rng,
    faux.mot,
    vrais.map((p) => ({ label: p.mot, why: `${decoupePrefixe(p)} Le préfixe est bien là.` })),
  );
  return {
    prompt: `Trouve l’intrus : dans quel mot « ${lettresDe(prefixe)} » n’est-il pas un préfixe ?`,
    answer,
    traps,
    hint: 'Enlève le début du mot. Reste-t-il un mot dont le sens est lié ?',
    steps: [
      `Enlève « ${lettresDe(prefixe)} » au début de chaque mot.`,
      'Vérifie si le mot qui reste garde un sens lié.',
      `Retiens ceci : ${faux.pourquoi}`,
      `Choisis donc l’intrus : **${faux.mot}**.`,
    ],
  };
}

/** Une définition par sens de préfixe : trois mots aux préfixes bien différents. */
function associerPrefixes(rng: Rng, n: 3 | 5): QuestionDraft {
  const choisis =
    n === 3
      ? sansDoublon(rng, PREFIXES, 3, (a, b) => SENS_PREFIXE[a.prefixe] === SENS_PREFIXE[b.prefixe])
      : pickN(rng, PREFIXES, 5);
  return associerParBulles(
    rng,
    `Associe chaque mot (${choisis.map((p) => p.mot).join(', ')}) à ${n === 3 ? 'ce que veut dire son préfixe' : 'sa définition'}.`,
    choisis.map((p) => [p.mot, n === 3 ? SENS_PREFIXE[p.prefixe] : p.definition]),
    'Repère le préfixe, puis le mot simple.',
    'Repère dans chaque mot le **préfixe**, puis le **mot simple**.',
  );
}

function piegesPrefixe(p: Prefixe_): [string, string][] {
  return [
    [p.base, `« ${p.base} » est le mot simple. Ajoute un préfixe devant.`],
    ...TOUS_PREFIXES.filter((x) => x !== p.prefixe).map((x): [string, string] => [
      `${lettresDe(x)}${p.base}`,
      p.prefixe === 'im-' && x === 'in-' ? regleDe('im-') : `Avec « ${p.base} », il faut « ${p.prefixe} ».`,
    ]),
  ];
}

function construirePrefixe(p: Prefixe_, guide: boolean): QuestionDraft {
  const prompt = guide
    ? `Avec « ${p.base} » et le préfixe « ${p.prefixe} », écris un seul mot.`
    : negatif(p.prefixe)
      ? `Écris le contraire de « ${p.base} » en ajoutant le préfixe « in- » ou « im- ».`
      : `Avec « ${p.base} » et un préfixe, écris un seul mot qui veut dire : ${p.definition}.`;
  const mal: [string, string][] = negatif(p.prefixe)
    ? [[`mal${p.base}`, 'Ici, on demande le préfixe « in- » ou « im- ».']]
    : [];
  return ecrire([p.mot], [...piegesPrefixe(p), ...mal], {
    prompt,
    hint: guide
      ? 'Colle les deux morceaux, sans espace.'
      : negatif(p.prefixe)
        ? 'Regarde la première lettre du mot simple.'
        : 'Faut-il dire « de nouveau » ou l’action contraire ?',
    steps: [
      `Pars du **mot simple** « ${p.base} ».`,
      regleDe(p.prefixe),
      guide ? `Place « ${p.prefixe} » devant « ${p.base} », sans espace.` : `Vérifie ce sens : ${p.definition}.`,
      `Écris donc **${p.mot}**.`,
    ],
  });
}

function prefixeDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return sensPrefixe(rng);
    case 2: {
      const forme = rng.int(0, 2);
      if (forme === 0) return choisirPrefixe(rng);
      return forme === 1 ? fauxPrefixe(rng) : associerPrefixes(rng, 3);
    }
    case 3:
      return construirePrefixe(rng.pick(PREFIXES), true);
    case 4:
      return rng.int(0, 1) === 0 ? construirePrefixe(rng.pick(PREFIXES), false) : associerPrefixes(rng, 5);
    default:
      return texteAEcrire(
        {
          prompt:
            'Lis le texte. Complète chaque ligne avec le mot entre parenthèses et un préfixe : re-, dé-, in- ou im-.',
          titre: 'L’atelier des préfixes',
          hint: 'Sur chaque ligne, faut-il « de nouveau », l’action contraire ou « ne… pas » ?',
          steps: [
            'Lis chaque ligne avec le mot entre parenthèses.',
            'Retiens : « re- » veut dire « de nouveau », « dé- » dit le contraire.',
            'Pense à « in- » ou « im- » pour dire non.',
          ],
        },
        pickN(rng, PREFIXES, 4).map((p) => ({ texte: p.phrase.replace('{}', `… (${p.base})`), bon: p.mot })),
      );
  }
}

// ───────────────────────── 3. Suffixes ─────────────────────────

const TOUS_SUFFIXES: readonly string[] = [...new Set(SUFFIXES.map((s) => s.suffixe))];
/** Les noms en « -age » ont d'autres formes possibles (nettoiement) : pas de saisie sans suffixe donné. */
const SANS_AIDE = SUFFIXES.filter((s) => s.mot !== 'nettoyage');
/** Sens trop proches pour être proposés ensemble. */
const SENS_VOISINS = (a: string, b: string) => {
  const proches = [SUFFIXES_SENS.maniere, SUFFIXES_SENS.qualite];
  return a === b || (proches.includes(a) && proches.includes(b));
};
const sensDeMot = (mot: string) => {
  const s = SUFFIXES.find((x) => x.mot === mot);
  if (!s) throw new RangeError(`mot sans suffixe : ${mot}`);
  return s.sens;
};
const SUFFIXES_SENS = { maniere: sensDeMot('doucement'), qualite: sensDeMot('dangereux') };

function sensSuffixe(rng: Rng): QuestionDraft {
  const s = rng.pick(SUFFIXES);
  const autres = sansDoublon(
    rng,
    SUFFIXES.filter((x) => !SENS_VOISINS(x.sens, s.sens)),
    2,
    (a, b) => SENS_VOISINS(a.sens, b.sens),
  );
  const { answer, traps } = choice(
    rng,
    s.sens,
    autres.map((a) => ({ label: a.sens, why: `Ce sens est celui de « ${a.suffixe} » (comme dans « ${a.mot} »).` })),
  );
  return {
    prompt: `Dans « ${s.mot} », formé sur « ${s.base} », qu’indique le suffixe « ${s.suffixe} » ?`,
    answer,
    traps,
    hint: `Compare « ${s.base} » et « ${s.mot} ». Qu’est-ce qui change dans le sens ?`,
    steps: [
      `Compare « ${s.base} » et « ${s.mot} ».`,
      `Repère le **suffixe** « ${s.suffixe} », placé à la fin.`,
      retenirSens(s.mot, s.definition),
      `Choisis donc **${s.sens}**.`,
    ],
  };
}

function repererSuffixe(rng: Rng): QuestionDraft {
  const s = rng.pick(SUFFIXES);
  const autres = pickN(
    rng,
    TOUS_SUFFIXES.filter((x) => x !== s.suffixe && !s.mot.endsWith(lettresDe(x))),
    2,
  ).map((x) => ({ label: x, why: `« ${s.mot} » ne se termine pas par « ${x} ».` }));
  const { answer, traps } = choice(rng, s.suffixe, [
    { label: s.base, why: `« ${s.base} » est le mot simple, pas le morceau ajouté.` },
    ...autres,
  ]);
  return {
    prompt: `Quel suffixe a-t-on ajouté pour former « ${s.mot} » à partir de « ${s.base} » ?`,
    answer,
    traps,
    hint: 'Regarde la fin du mot.',
    steps: [
      `Compare « ${s.base} » et « ${s.mot} ».`,
      'Regarde ce qui est ajouté à la fin.',
      `Choisis donc **${s.suffixe}**.`,
    ],
  };
}

function associerSuffixes(rng: Rng, n: 3 | 5): QuestionDraft {
  const choisis =
    n === 3 ? sansDoublon(rng, SUFFIXES, 3, (a, b) => SENS_VOISINS(a.sens, b.sens)) : pickN(rng, SUFFIXES, 5);
  return associerParBulles(
    rng,
    `Associe chaque mot (${choisis.map((s) => s.mot).join(', ')}) à ${n === 3 ? 'ce qu’indique son suffixe' : 'sa définition'}.`,
    choisis.map((s) => [s.mot, n === 3 ? s.sens : s.definition]),
    'Repère le suffixe, puis le mot simple.',
    'Repère le **suffixe** à la fin de chaque mot.',
  );
}

function piegesSuffixe(s: Suffixe): [string, string][] {
  return [
    [s.base, `« ${s.base} » est le mot simple. Ajoute un suffixe à la fin.`],
    [`${s.base}${lettresDe(s.suffixe)}`, 'Attention à la jonction : le mot simple change un peu devant le suffixe.'],
  ];
}

function construireSuffixe(s: Suffixe, guide: boolean): QuestionDraft {
  const feminin = guide ? undefined : FEMININS[s.mot];
  return ecrire(ecritures(feminin ? [s.mot, feminin] : [s.mot]), piegesSuffixe(s), {
    prompt: guide
      ? `Avec « ${s.base} » et le suffixe « ${s.suffixe} », écris : ${s.definition}.`
      : `Écris un seul mot (un ${s.classe}), formé sur « ${s.base} », qui veut dire : ${s.definition}.`,
    hint: guide ? 'Colle les deux morceaux, puis vérifie l’orthographe.' : 'Quel morceau mettre à la fin ?',
    steps: [
      `Pars du **mot simple** « ${s.base} ».`,
      guide
        ? `Ajoute le **suffixe** « ${s.suffixe} » à la fin.`
        : `Pense au **suffixe** « ${s.suffixe} » pour dire : ${s.definition}.`,
      `${s.base}${lettresDe(s.suffixe)}` === s.mot
        ? 'Garde les deux morceaux entiers, sans rien changer.'
        : 'Vérifie la jonction, car le mot simple change un peu.',
      `Écris donc **${s.mot}**${feminin ? ` ou **${feminin}**` : ''}.`,
    ],
  });
}

function suffixeDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return sensSuffixe(rng);
    case 2:
      return rng.int(0, 1) === 0 ? repererSuffixe(rng) : associerSuffixes(rng, 3);
    case 3:
      return construireSuffixe(rng.pick(SUFFIXES), true);
    case 4:
      return rng.int(0, 1) === 0 ? construireSuffixe(rng.pick(SANS_AIDE), false) : associerSuffixes(rng, 5);
    default: {
      const choisis = pickN(rng, SANS_AIDE, 4);
      const premier = at(choisis, 0);
      return texteAEcrire(
        {
          prompt: 'Lis le texte. Complète chaque ligne avec un mot à suffixe, formé sur le mot entre parenthèses.',
          titre: 'La fabrique des mots',
          hint: 'Sur chaque ligne, cherche le sens : petit, personne, manière, lieu, arbre… ?',
          steps: [
            'Cherche à chaque ligne le sens que donne la phrase.',
            `Commence : à la ligne 1, ajoute « ${premier.suffixe} » à « ${premier.base} ».`,
            'Vérifie l’orthographe à la jonction des deux morceaux.',
          ],
        },
        choisis.map((s) => ({ texte: s.phrase.replace('{}', `… (${s.base})`), bon: s.mot })),
      );
    }
  }
}

// ───────────────────────── 4. Synonymes et antonymes ─────────────────────────

const DEF_RELATION = {
  synonyme: 'Cherche un **synonyme** : un mot de sens proche.',
  antonyme: 'Cherche un **antonyme** : un mot de sens contraire.',
} as const;
const unDe = { synonyme: 'veut dire presque la même chose que', antonyme: 'est le contraire de' } as const;
/** Mots rares donnés en réponse : leur sens est rappelé dans l'explication. */
const GLOSES: Readonly<Record<string, string>> = {
  prévoyant: ' « Prévoyant » veut dire qui pense à l’avance à ce qui peut arriver.',
  indolent: ' « Indolent » veut dire mou, qui évite l’effort.',
  frêle: ' « Frêle » veut dire mince et peu solide.',
  stimuler: ' « Stimuler » veut dire donner de l’élan.',
  audacieux: ' « Audacieux » veut dire qui ose beaucoup.',
};
const juste = (p: Paire) => `Retiens : « ${p.reponse} » ${unDe[p.relation]} « ${p.mot} ».${GLOSES[p.reponse] ?? ''}`;
const memeClasse = (p: Paire) => `Garde la même **classe grammaticale** : ici, un ${p.classe}.`;
const etapesPaire = (p: Paire, verbe: 'Choisis' | 'Écris') => [
  DEF_RELATION[p.relation],
  memeClasse(p),
  juste(p),
  `${verbe} donc **${p.reponse}**.`,
];
/** « du nom », « du verbe », « de l’adjectif ». */
const deLaClasse = (p: Paire) => (p.classe === 'adjectif' ? 'de l’adjectif' : `du ${p.classe}`);
/** Mots sans rapport avec les paires du chapitre, par classe. */
const HORS_SUJET = {
  nom: ['fenêtre', 'chaussure', 'cahier', 'nuage'],
  verbe: ['éternuer', 'repeindre', 'tousser', 'bâiller'],
  adjectif: ['carré', 'violet', 'rond', 'salé'],
} as const;
/** Réponses trop proches pour être proposées dans la même association. */
const CONFONDUS: readonly (readonly string[])[] = [['défaite', 'échec']];
const confondues = (a: Paire, b: Paire) =>
  a.mot === b.mot || a.reponse === b.reponse || CONFONDUS.some((c) => c.includes(a.reponse) && c.includes(b.reponse));
const RARES = new Set(['prévoyant', 'indolent', 'frêle', 'stimuler', 'tapage', 'audacieux', 'menteur', 'lâcheté']);
const COURANTES = PAIRES.filter((p) => !RARES.has(p.reponse));
const DIFFICILES = PAIRES.filter((p) => RARES.has(p.reponse));
/**
 * Autres réponses acceptées, de mêmes initiale et longueur que la réponse principale : citées dans les données
 * (« soutenir », « intrépide ») ou listées par le portail lexical du CNRTL (synonymie, antonymie).
 */
const AUSSI: Readonly<Record<string, readonly string[]>> = {
  'victoire antonyme': ['déroute', 'débâcle'],
  'encourager synonyme': ['soutenir'],
  'monter synonyme': ['grandir', 'grossir'],
  'prudent antonyme': ['intrépide'],
  'fragile synonyme': ['fluet'],
  'fragile antonyme': ['stable'],
};

/** Le mot en relation inverse avec le même mot de départ, s'il est cité. */
const opposeeDe = (p: Paire) => PAIRES.find((x) => x.mot === p.mot && x.relation !== p.relation);

function optionsDe(rng: Rng, p: Paire, n: 2 | 3): Option[] {
  const hors = rng.shuffle(HORS_SUJET[p.classe]).map((label) => ({
    label,
    why: `« ${label} » n’a pas de rapport avec « ${p.mot} ».`,
  }));
  const opposee = opposeeDe(p);
  const contresens: Option[] = opposee
    ? [
        {
          label: opposee.reponse,
          why: `« ${opposee.reponse} » est un ${opposee.relation} : on demande un ${p.relation}.`,
        },
      ]
    : [];
  const [autre, classe] = p.autreClasse;
  const mauvaiseClasse = {
    label: autre,
    why: `« ${autre} » n’a pas la bonne classe : c’est un ${classe}, et « ${p.mot} » est un ${p.classe}.`,
  };
  return (n === 2 ? [...contresens, ...hors] : [mauvaiseClasse, ...contresens, ...hors]).slice(0, n);
}

function choisirMot(rng: Rng, n: 2 | 3): QuestionDraft {
  const p = rng.pick(n === 2 ? COURANTES : PAIRES);
  const { answer, traps } = choice(rng, p.reponse, optionsDe(rng, p, n));
  return {
    prompt: `Quel est un ${p.relation} ${deLaClasse(p)} « ${p.mot} » ?`,
    answer,
    traps,
    hint: 'Cherche un mot de la même classe, puis vérifie le sens.',
    steps: etapesPaire(p, 'Choisis'),
  };
}

function associerPaires(rng: Rng, n: 3 | 5): QuestionDraft {
  const relation = rng.pick(['synonyme', 'antonyme'] as const);
  const choisis = sansDoublon(
    rng,
    PAIRES.filter((p) => p.relation === relation),
    n,
    confondues,
  );
  return associerParBulles(
    rng,
    `Associe chaque mot (${choisis.map((p) => p.mot).join(', ')}) à son ${relation}.`,
    choisis.map((p) => [p.mot, p.reponse]),
    'Les deux mots d’une paire ont la même classe.',
    DEF_RELATION[relation],
  );
}

function ecrirePaire(p: Paire): QuestionDraft {
  const accepted = ecritures([p.reponse, ...(AUSSI[`${p.mot} ${p.relation}`] ?? [])]);
  const [autre, classe] = p.autreClasse;
  const opposee = opposeeDe(p);
  const pieges: (readonly [string, string])[] = [
    [p.mot, 'Tu as recopié le mot de départ.'],
    [autre, `« ${autre} » est un ${classe}. Il faut un ${p.classe}.`],
    ...(opposee ? [[opposee.reponse, `C’est un ${opposee.relation} : on demande un ${p.relation}.`] as const] : []),
  ];
  return ecrire(accepted, pieges, {
    prompt: `Écris un ${p.relation} ${deLaClasse(p)} « ${p.mot} ». ${initiale(p.reponse)}`,
    hint: 'Garde la même classe de mot. Teste ta réponse dans une phrase.',
    steps: etapesPaire(p, 'Écris'),
  });
}

function paireDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return choisirMot(rng, 2);
    case 2:
      return rng.int(0, 1) === 0 ? choisirMot(rng, 3) : associerPaires(rng, 3);
    case 3:
      return ecrirePaire(rng.pick(COURANTES));
    case 4:
      return rng.int(0, 1) === 0 ? ecrirePaire(rng.pick(DIFFICILES)) : associerPaires(rng, 5);
    default: {
      const relation = rng.pick(['synonyme', 'antonyme'] as const);
      const choisies = sansDoublon(
        rng,
        PAIRES.filter((p) => p.relation === relation),
        4,
        confondues,
      );
      const premiere = at(choisies, 0);
      return parLignes(
        rng,
        {
          prompt: `Lis le texte. Pour chaque ligne, choisis un ${relation} du mot entre guillemets.`,
          titre: relation === 'synonyme' ? 'Les mots voisins' : 'Le monde à l’envers',
          hint: 'La réponse a la même classe que le mot entre guillemets.',
        },
        choisies.map((p) => ({
          texte: p.phrase.replace('{}', `« ${p.mot} »`),
          bon: p.reponse,
          // Le mot de relation inverse, quand il existe, est le distracteur le plus tentant.
          autres: [p.autreClasse[0], opposeeDe(p)?.reponse ?? rng.pick(HORS_SUJET[p.classe])],
        })),
        [
          DEF_RELATION[relation],
          `Garde la **classe grammaticale** : à la ligne 1, un ${premiere.classe}.`,
          'Écarte les mots d’une autre classe ou d’un autre sens.',
          dansLOrdre(choisies.map((p) => p.reponse)),
        ],
      );
    }
  }
}

// ───────────────────────── 5. Mot générique et mots particuliers ─────────────────────────

const mots = (g: Groupe) => g.particuliers.map((p) => p.mot);
const voisins = (a: Groupe, b: Groupe) => a === b || (a.voisins ?? []).includes(b.generique);
const autresGroupes = (rng: Rng, g: Groupe, n: number) =>
  sansDoublon(
    rng,
    GROUPES.filter((x) => !voisins(x, g)),
    n,
    voisins,
  );
const appartient = (mot: string, g: Groupe) => `« ${mot} » est un mot particulier de « ${g.generique} ».`;
const liste = (xs: readonly string[]) => xs.map((x) => `« ${x} »`).join(', ');
/** Un mot juste mais trop large (« meuble » pour des sièges). */
const tropLarge = (g: Groupe) => at(g.larges, 0);

function nommerGroupe(rng: Rng): QuestionDraft {
  const g = rng.pick(GROUPES);
  const trois = pickN(rng, mots(g), 3);
  const { answer, traps } = choice(
    rng,
    g.generique,
    autresGroupes(rng, g, 2).map((x) => ({
      label: x.generique,
      why: `Sous « ${x.generique} », on range par exemple « ${rng.pick(mots(x))} ». Ici, c’est autre chose.`,
    })),
  );
  return {
    prompt: `Quel mot générique rassemble ${liste(trois)} ?`,
    answer,
    traps,
    hint: 'Demande-toi : ce sont tous des… ?',
    steps: [
      `Lis les trois mots : ${trois.join(', ')}.`,
      'Cherche le **mot générique** : il rassemble tout le groupe.',
      `Vérifie : ${appartient(at(trois, 0), g)}`,
      `Choisis donc **${g.generique}**.`,
    ],
  };
}

function choisirParticulier(rng: Rng): QuestionDraft {
  const g = rng.pick(GROUPES);
  const [modele, bon] = pickN(rng, mots(g), 2) as [string, string];
  const autres = autresGroupes(rng, g, 3).map((x) => {
    const mot = rng.pick(mots(x));
    return { label: mot, why: appartient(mot, x) };
  });
  const { answer, traps } = choice(rng, bon, autres);
  return {
    prompt: `Quel mot est rangé avec « ${modele} » sous le mot générique « ${g.generique} » ?`,
    answer,
    traps,
    hint: `Pour chaque mot, demande-toi : est-ce un mot du groupe « ${g.generique} » ?`,
    steps: [
      `Regarde le **mot générique** : « ${g.generique} ».`,
      'Cherche un autre **mot particulier** de ce groupe.',
      `Retiens ceci : ${appartient(bon, g)}`,
      `Choisis donc **${bon}**.`,
    ],
  };
}

function associerGroupes(rng: Rng, n: 3 | 5): QuestionDraft {
  const choisis = sansDoublon(rng, GROUPES, n, voisins).map((g) => ({ g, mot: rng.pick(mots(g)) }));
  return associerParBulles(
    rng,
    `Associe chaque mot particulier (${choisis.map((c) => c.mot).join(', ')}) à son mot générique.`,
    choisis.map((c) => [c.mot, c.g.generique]),
    'Pour chaque mot, complète : « c’est une sorte de… ».',
    'Demande-toi, pour chaque mot : quel **mot générique** le contient ?',
  );
}

const piegesLarges = (g: Groupe) =>
  g.larges.map((m) => [m, `« ${m} » est trop large. Cherche le mot générique le plus précis.`] as const);

function ecrireGenerique(rng: Rng): QuestionDraft {
  const g = rng.pick(GROUPES);
  const trois = pickN(rng, mots(g), 3);
  const pieges: (readonly [string, string])[] = trois.map((m) => [
    m,
    `« ${m} » est un mot particulier. Cherche le mot qui rassemble les trois.`,
  ]);
  return ecrire(ecritures(g.accepte), [...pieges, ...piegesLarges(g)], {
    prompt: `Écris le mot générique le plus précis qui rassemble ${liste(trois)}.`,
    hint: 'Complète : « ce sont des… ».',
    steps: [
      `Lis les trois mots : ${trois.join(', ')}.`,
      'Cherche le **mot générique** qui les contient tous.',
      `Écarte un mot trop large, comme « ${tropLarge(g)} ».`,
      `Écris donc **${g.generique}**.`,
    ],
  });
}

/** Trois mots d'un groupe et un intrus : repérer l'intrus, puis nommer le groupe des autres. */
function nommerSansIntrus(rng: Rng): QuestionDraft {
  const g = rng.pick(GROUPES);
  const trois = pickN(rng, mots(g), 3);
  const [x] = autresGroupes(rng, g, 1) as [Groupe];
  const intrus = rng.pick(mots(x));
  const pieges: (readonly [string, string])[] = [
    [intrus, `${appartient(intrus, x)} C’est l’intrus.`],
    [x.generique, `« ${x.generique} » est le groupe de l’intrus. Regarde les trois autres mots.`],
    ...trois.map((m) => [m, `« ${m} » est un mot particulier. Cherche le mot qui rassemble.`] as const),
    ...piegesLarges(g),
  ];
  return ecrire(ecritures(g.accepte), pieges, {
    prompt: `Un intrus s’est glissé ici : ${liste(rng.shuffle([...trois, intrus]))}. Écris le mot générique le plus précis des trois autres.`,
    hint: 'Trois mots vont ensemble. Trouve-les avant de les nommer.',
    steps: [
      'Cherche les trois mots qui vont ensemble.',
      `Écarte l’intrus : ${appartient(intrus, x)}`,
      `Nomme le groupe de : ${trois.join(', ')}.`,
      `Écris donc le **mot générique** : **${g.generique}**.`,
    ],
  });
}

const PHRASES_GENERIQUES = [
  (a: string, b: string) => `Sur la liste, Mina lit « ${a} » et « ${b} ».`,
  (a: string, b: string) => `Dans le catalogue, on voit « ${a} » et « ${b} ».`,
  (a: string, b: string) => `Le guide montre « ${a} », puis « ${b} ».`,
  (a: string, b: string) => `Sur son dessin, Noé écrit « ${a} » et « ${b} ».`,
];

function rangementGeneriques(rng: Rng): QuestionDraft {
  const lignes = sansDoublon(rng, GROUPES, 4, voisins).map((g) => ({
    g,
    deux: pickN(rng, mots(g), 2) as [string, string],
  }));
  const premiere = at(lignes, 0);
  return parLignes(
    rng,
    {
      prompt:
        'Lis le texte. Pour chaque ligne, choisis le mot générique le plus précis des deux mots entre guillemets.',
      titre: 'Le grand rangement',
      hint: 'Sur chaque ligne, complète : « ce sont des… ».',
    },
    lignes.map(({ g, deux: [a, b] }, i) => {
      const phrase = PHRASES_GENERIQUES[i % PHRASES_GENERIQUES.length];
      return {
        texte: phrase ? phrase(a, b) : `${a}, ${b}`,
        bon: g.generique,
        autres: [tropLarge(g), ...autresGroupes(rng, g, 1).map((x) => x.generique)],
      };
    }),
    [
      'Lis les deux mots entre guillemets, ligne par ligne.',
      `Commence : « ${premiere.deux[0]} » et « ${premiere.deux[1]} » vont sous « ${premiere.g.generique} ».`,
      'Écarte à chaque ligne le mot trop large.',
      dansLOrdre(lignes.map((l) => l.g.generique)),
    ],
  );
}

function generiqueDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return nommerGroupe(rng);
    case 2:
      return rng.int(0, 1) === 0 ? choisirParticulier(rng) : associerGroupes(rng, 3);
    case 3:
      return ecrireGenerique(rng);
    case 4:
      return rng.int(0, 1) === 0 ? nommerSansIntrus(rng) : associerGroupes(rng, 5);
    default:
      return rangementGeneriques(rng);
  }
}

// ───────────────────────── 6. Expressions et locutions ─────────────────────────

const LIRE_ENTIER = 'Lis le groupe de mots en entier, comme un bloc.';
const signifie = (e: Expression) => `Retiens : « ${e.texte} » veut dire : ${e.sens}.`;
const nommee = (e: Expression) => (e.sorte === 'expression' ? 'l’**expression**' : 'la **locution**');
/** Deux expressions de sens voisin ne sont jamais proposées ensemble. */
const SENS_VOISINS_EXPRESSIONS: readonly (readonly string[])[] = [['tout à coup', 'sur-le-champ']];
const memeSens = (a: Expression, b: Expression) =>
  a === b || SENS_VOISINS_EXPRESSIONS.some((v) => v.includes(a.texte) && v.includes(b.texte));
/** Au niveau 4, aucune lettre n'est donnée : seulement les trous à une seule réponse. */
const SANS_LETTRE = EXPRESSIONS.filter((e) => !e.lettreObligatoire);

const autresSensExpression = (rng: Rng, e: Expression, n: number): Option[] => [
  { label: e.piege[0], why: e.piege[1] },
  ...sansDoublon(
    rng,
    EXPRESSIONS.filter((x) => !memeSens(x, e)),
    n - 1,
    memeSens,
  ).map((x) => ({ label: x.sens, why: `Ce sens est celui de « ${x.texte} ».` })),
];

function choisirSensExpression(rng: Rng, n: 2 | 3): QuestionDraft {
  const e = rng.pick(EXPRESSIONS);
  const { answer, traps } = choice(rng, e.sens, autresSensExpression(rng, e, n));
  return {
    prompt:
      n === 2
        ? `Que veut dire « ${e.texte} » ?`
        : `${e.phrase} Que veut dire ${e.sorte === 'expression' ? 'l’expression' : 'la locution'} entre guillemets ?`,
    answer,
    traps,
    hint: 'Oublie le sens mot à mot. Pense à la situation.',
    steps: [
      `Lis en entier ${nommee(e)} « ${e.texte} ».`,
      'Oublie le sens mot à mot et pense à la situation.',
      signifie(e),
      `Choisis donc **${e.sens}**.`,
    ],
  };
}

function associerExpressions(rng: Rng, n: 3 | 5): QuestionDraft {
  const choisis = sansDoublon(rng, EXPRESSIONS, n, memeSens);
  return associerParBulles(
    rng,
    `Associe chaque groupe de mots (${choisis.map((e) => e.texte).join(' ; ')}) à son sens.`,
    choisis.map((e) => [e.texte, e.sens]),
    'Commence par celles que tu as déjà entendues.',
    LIRE_ENTIER,
  );
}

const trouee = (e: Expression) => e.texte.replace(e.trou, '___');

function completer(rng: Rng, e: Expression, aide: boolean): QuestionDraft {
  const pieges = pickN(
    rng,
    EXPRESSIONS.filter((x) => x.trou !== e.trou),
    2,
  ).map((x) => [x.trou, `« ${x.trou} » appartient à « ${x.texte} ».`] as const);
  const lettre = aide ? ` Le mot commence par « ${e.trou.charAt(0)} ».` : '';
  return ecrire(e.trou === 'cœur' ? ['cœur', 'coeur'] : [e.trou], pieges, {
    prompt: `Complète : « ${trouee(e)} » veut dire : ${e.sens}.${lettre}`,
    hint: 'Récite le groupe de mots dans ta tête.',
    steps: [
      `Lis le sens demandé : ${e.sens}.`,
      'Essaie de réciter le groupe de mots en entier.',
      signifie(e),
      `Écris donc **${e.trou}**.`,
    ],
  });
}

function phrasesImagees(rng: Rng): QuestionDraft {
  const choisies = sansDoublon(rng, EXPRESSIONS, 4, memeSens);
  const premiere = at(choisies, 0);
  return parLignes(
    rng,
    {
      prompt: 'Lis le texte. Pour chaque ligne, choisis le sens des mots entre guillemets.',
      titre: 'Parler en images',
      hint: 'La phrase autour t’aide à comprendre.',
    },
    choisies.map((e) => ({
      texte: e.phrase,
      bon: e.sens,
      autres: autresSensExpression(rng, e, 3).map((o) => o.label),
    })),
    [
      'Lis chaque phrase et oublie le sens mot à mot.',
      `Commence par la ligne 1 : pense à « ${premiere.texte} ».`,
      ...deuxParDeux(choisies.map((e) => e.sens)),
    ],
  );
}

function expressionDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return choisirSensExpression(rng, 2);
    case 2:
      return rng.int(0, 1) === 0 ? choisirSensExpression(rng, 3) : associerExpressions(rng, 3);
    case 3:
      return completer(rng, rng.pick(EXPRESSIONS), true);
    case 4:
      return rng.int(0, 1) === 0 ? completer(rng, rng.pick(SANS_LETTRE), false) : associerExpressions(rng, 5);
    default:
      return phrasesImagees(rng);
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
  lesson: {
    memo: n.memo,
    source: programme(n.factId),
    sources: sourcesVocabulaireCm2([n.factId, ...n.faits]),
  },
  generate: n.generate,
});

const faitsDes = (xs: readonly { readonly faitId: string }[]) => xs.map((x) => x.faitId);

export const FCM2_VOCABULAIRE: readonly Skill[] = [
  skill({
    id: 'fcm2-familles-de-mots',
    title: 'Les familles de mots',
    memo: [
      'Une **famille de mots** partage un **radical** : grand, grandir, agrandir.',
      'Le radical peut changer un peu : fleur donne « floral ».',
    ],
    sens: SENS_VOCABULAIRE_CM2.familles,
    factId: 'v2-prog-relations',
    faits: [
      'v2-def-famille',
      'v2-def-radical',
      ...faitsDes(PARENTS.map((p) => p.membre)),
      ...faitsDes(AVEC_INTRUS.map(intrusDe)),
    ],
    generate: familleDraft,
  }),
  skill({
    id: 'fcm2-prefixes',
    title: 'Les préfixes in-, im-, dé-, re-',
    memo: [
      'Un **préfixe** se met devant : dans « refaire », « re- » dit « de nouveau ».',
      '« dé- » dit l’action contraire, et « in- » dit le contraire.',
      'Devant m, b ou p, « in- » devient « im- ».',
    ],
    sens: SENS_VOCABULAIRE_CM2.prefixes,
    factId: 'v2-prog-morphologie',
    faits: ['v2-def-prefixe', ...FAITS_PREFIXES, ...faitsDes(PREFIXES), ...faitsDes(FAUX_PREFIXES)],
    generate: prefixeDraft,
  }),
  skill({
    id: 'fcm2-suffixes',
    title: 'Les suffixes',
    memo: [
      'Un **suffixe** se met derrière : « fillette », c’est « fille » + « -ette ».',
      'Il peut changer la **classe grammaticale** du mot.',
    ],
    sens: SENS_VOCABULAIRE_CM2.suffixes,
    factId: 'v2-prog-morphologie',
    faits: ['v2-def-suffixe', ...faitsDes(SUFFIXES)],
    generate: suffixeDraft,
  }),
  skill({
    id: 'fcm2-synonymes-antonymes',
    title: 'Synonymes et antonymes de même classe',
    memo: [
      'Un **synonyme** a un sens proche, un **antonyme** un sens contraire : victoire, triomphe, défaite.',
      'Garde la même **classe grammaticale** : un nom avec un nom, un verbe avec un verbe.',
    ],
    sens: SENS_VOCABULAIRE_CM2.paires,
    factId: 'v2-prog-relations',
    faits: ['v2-def-synonyme', 'v2-def-antonyme', ...FAITS_AUTRES_REPONSES, ...faitsDes(PAIRES)],
    generate: paireDraft,
  }),
  skill({
    id: 'fcm2-mot-generique',
    title: 'Mot générique et mots particuliers',
    memo: [
      'Un **mot générique** rassemble : « siège » pour chaise, banc, fauteuil.',
      'Les **mots particuliers** sont précis. Astuce : « une chaise est une sorte de siège ».',
    ],
    sens: SENS_VOCABULAIRE_CM2.generique,
    factId: 'v2-prog-generique',
    faits: ['v2-prog-relations', ...faitsDes(GROUPES.flatMap((g) => g.particuliers))],
    generate: generiqueDraft,
  }),
  skill({
    id: 'fcm2-expressions-locutions',
    title: 'Expressions et locutions',
    memo: [
      'Une **expression** fait image : « poser un lapin », c’est ne pas venir à un rendez-vous.',
      'Une **locution** agit comme un seul mot : « tout à coup » veut dire « soudain ».',
    ],
    sens: SENS_VOCABULAIRE_CM2.expressions,
    factId: 'v2-prog-expressions',
    faits: ['v2-def-expression', 'v2-def-locution', ...faitsDes(EXPRESSIONS)],
    generate: expressionDraft,
  }),
];
