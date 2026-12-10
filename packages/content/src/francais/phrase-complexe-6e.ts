import { choice, num, traps as numTraps } from '../build.ts';
import { r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, Skill } from '../types.ts';
import {
  ACCORDS,
  COMPLEXES_LONGUES,
  COORDONNEES,
  DOUBLES,
  ELLIPSES,
  GROUPES_SANS_VERBE,
  JUXTAPOSEES,
  MIXTES,
  NOM_SIGNE,
  PROPOSITIONS,
  SENS_PHRASE_COMPLEXE_6E,
  SIMPLES,
  SUB_DEBUT,
  SUB_FIN,
  classeDe,
  faitPhraseComplexe6e,
  principaleTexte,
  propTexte,
  sourcesPhraseComplexe6e,
  subTexte,
  texteCoord,
  texteJuxta,
  texteSubord,
  type Classe6e,
  type Coord,
  type Juxta,
  type Signe,
  type Subord,
} from './phrase-complexe-6e.donnees.ts';
import { maj } from './phrase-simple.donnees.ts';
import { appariement, at, avecOuSansPoint, document, listes, pickN, saisies, segments, textTraps } from './outils.ts';

/**
 * Chapitre « La phrase complexe » (6e). Programme de français du cycle 3 (BO du 17 avril 2025), enseignement de la
 * langue, 6e : « Se repérer dans la phrase complexe ».
 */
const programme = (id: string) =>
  `Programme de français du cycle 3 (BO du 17 avril 2025), 6e — « ${faitPhraseComplexe6e(id).citation} »`;

const SUBORD: readonly Subord[] = [...SUB_FIN, ...SUB_DEBUT];

const COMPTE_VERBES = 'Compte les verbes conjugués : il en faut deux.';
const LISTE = 'mais, ou, et, or, ni, car';
const DEUX_VERBES = 'Repère les deux verbes conjugués.';

type Mode = 'juxtaposition' | 'coordination' | 'subordination';
const MODES: readonly Mode[] = ['juxtaposition', 'coordination', 'subordination'];
const AUCUN = 'phrase simple';

interface Exemple {
  readonly texte: string;
  readonly mode: Mode | typeof AUCUN;
  /** Explication d'une proposition fausse (piège). */
  readonly pourquoi: Rich;
  /** Bulle qui guide vers la bonne phrase. */
  readonly regarde: Rich;
  /** Mot qui relie les propositions (coordination et subordination). */
  readonly mot?: string;
}

const exJuxta = (j: Juxta): Exemple => ({
  texte: texteJuxta(j),
  mode: 'juxtaposition',
  pourquoi: `Les deux propositions sont séparées par ${NOM_SIGNE[j.signe]}, sans conjonction.`,
  regarde: `Repère ${NOM_SIGNE[j.signe]} entre les deux propositions, sans conjonction.`,
});
const exCoord = (c: Coord): Exemple => ({
  texte: texteCoord(c),
  mode: 'coordination',
  pourquoi: `« ${c.mot} » est une conjonction de coordination entre deux propositions.`,
  regarde: `Repère « ${c.mot} » entre les deux propositions.`,
  mot: c.mot,
});
const exSub = (x: Subord): Exemple => ({
  texte: texteSubord(x),
  mode: 'subordination',
  pourquoi: `« ${x.mot} » introduit la proposition subordonnée « ${subTexte(x)} ».`,
  regarde: `Repère « ${x.mot} » : ce mot ouvre la subordonnée.`,
  mot: x.mot,
});
const exSimple = (texte: string, verbe: string): Exemple => ({
  texte,
  mode: AUCUN,
  pourquoi: `Un seul verbe conjugué (« ${verbe} ») : une seule proposition.`,
  regarde: `Repère le seul verbe conjugué : « ${verbe} ».`,
});

/** Phrases simples typiques (niveau 1) : sans piège ni temps composé. */
const SIMPLES_TYPES = SIMPLES.filter((s) => s.piege === undefined && !s.verbe.includes(' '));

const unJuxta = (rng: Rng) => exJuxta(rng.pick(JUXTAPOSEES));
const unCoord = (rng: Rng) => exCoord(rng.pick(COORDONNEES));
const unSub = (rng: Rng, banque: readonly Subord[] = SUBORD) => exSub(rng.pick(banque));
const unSimple = (rng: Rng, banque: typeof SIMPLES = SIMPLES) => {
  const s = rng.pick(banque);
  return exSimple(s.texte, s.verbe);
};

/** QCM « quelle phrase… » : la bonne phrase et des phrases d'autres modes. */
function quellePhrase(rng: Rng, bon: Exemple, faux: readonly Exemple[], prompt: string, repere: Rich): QuestionDraft {
  const { answer, traps } = choice(
    rng,
    bon.texte,
    faux.map((f) => ({ label: f.texte, why: f.pourquoi })),
  );
  return {
    prompt,
    answer,
    traps,
    hint: 'Repère les verbes conjugués, puis regarde ce qui sépare ou relie les propositions.',
    steps: [COMPTE_VERBES, repere, bon.regarde, `Choisis : **${bon.texte}**`],
  };
}

/** Un verbe pronominal est accepté avec ou sans son pronom. */
const verbeAccepte = (v: string): string[] => [...new Set([v, v.replace(/^(se |s’)/, '')])];
const saisieVerbe = (v: string) => ({
  mode: 'text' as const,
  // L’orthographe rectifiée (« fraichit ») est acceptée.
  accepted: verbeAccepte(v).flatMap((x) => (x.includes('aî') ? [x, x.replace('aî', 'ai')] : [x])),
});
const saisieMot = (mot: string) => ({ mode: 'text' as const, accepted: mot === 'dès que' ? [mot, 'des que'] : [mot] });
/** Un groupe sujet est accepté avec « œ » ou « oe ». */
const saisieSujet = (sujet: string) => ({
  mode: 'text' as const,
  accepted: [...new Set([sujet, sujet.replace('œ', 'oe')])],
});

const avecVariantes = (texte: string): string[] => {
  const base = [...avecOuSansPoint(texte)];
  return [...base, ...base.filter((t) => t.includes('œ')).map((t) => t.replaceAll('œ', 'oe'))];
};

// ───────────────────────── 1. La proposition ─────────────────────────

const listeVerbes = (verbes: readonly string[]) => verbes.map((v) => `« ${v} »`).join(', ');

function propositionDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const bon = propTexte(rng.pick(PROPOSITIONS));
      const faux = pickN(rng, GROUPES_SANS_VERBE, 2);
      const { answer, traps } = choice(
        rng,
        bon,
        faux.map((g) => ({ label: g, why: `« ${g} » n’a pas de verbe conjugué : ce n’est qu’un groupe de mots.` })),
      );
      return {
        prompt: 'Quelle suite de mots est une proposition ?',
        answer,
        traps,
        hint: 'Cherche un verbe conjugué et le groupe qui fait l’action ou dont on parle.',
        steps: [
          'Retiens : une proposition a un groupe sujet et un verbe conjugué.',
          'Cherche un verbe conjugué dans chaque suite de mots.',
          `Écarte « ${at(faux, 0)} » et « ${at(faux, 1)} » : aucun verbe conjugué.`,
          `Choisis : **${bon}**.`,
        ],
      };
    }
    case 2: {
      const choisis = pickN(rng, ACCORDS, 3).map((a) => ({ s: rng.pick(a.sujets), g: rng.pick(a.groupes) }));
      const { right, pairs } = appariement(
        rng,
        choisis.map((x) => x.g),
      );
      return {
        prompt: `Forme trois propositions : associe chaque groupe sujet (${listeVerbes(choisis.map((x) => x.s).sort())}) au groupe verbal qui s’accorde avec lui. Verbes à observer : ${listeVerbes(choisis.map((x) => x.g.split(' ')[0] ?? '').sort())}.`,
        answer: { kind: 'match', left: choisis.map((x) => x.s), right, pairs },
        hint: 'Regarde la terminaison de chaque verbe : elle indique quel sujet lui convient.',
        steps: [
          'Lis la terminaison de chaque verbe.',
          'Cherche le sujet qui commande cette terminaison.',
          'Vérifie que chaque sujet sert une seule fois.',
          `Associe ainsi : ${choisis.map((x) => `**${x.s} ${x.g}**`).join(' ; ')}.`,
        ],
      };
    }
    case 3: {
      const c = rng.pick(COORDONNEES.filter((x) => x.a.s !== x.b.s));
      const x = c.b;
      return {
        prompt: `Lis « ${texteCoord(c)} » Écris le groupe sujet et le verbe de la seconde proposition.`,
        answer: {
          kind: 'cloze',
          parts: segments(['Groupe sujet : ', 'Verbe conjugué : ']),
          blanks: [saisieSujet(x.s), saisieVerbe(x.v)],
        },
        hint: 'La seconde proposition commence après le mot qui relie les deux parties.',
        steps: [
          `Repère le premier verbe : « ${c.a.v} ».`,
          `Passe après « ${c.mot} » : la seconde proposition commence là.`,
          `Cherche dans « ${propTexte(x)} » de qui ou de quoi on parle.`,
          `Écris : sujet **${x.s}**, verbe **${x.v}**.`,
        ],
      };
    }
    case 4: {
      const e = rng.pick(ELLIPSES);
      const n = e.verbes.length;
      return {
        prompt: `Le sujet n’est écrit qu’une fois. Combien de propositions contient « ${e.texte} » ? Écris ce nombre en chiffres.`,
        answer: num(n),
        traps: numTraps(r(n), [
          [1, 'Le sujet n’est écrit qu’une fois, mais chaque verbe conjugué forme une proposition.'],
          [n - 1, 'Tu en as oublié une : compte tous les verbes conjugués.'],
          [n + 1, 'Tu en as compté une de trop : un nom ou un infinitif ne forme pas de proposition.'],
        ]),
        hint: 'Repère chaque verbe conjugué et demande-toi quel est son sujet, même s’il n’est pas répété.',
        steps: [
          'Repère chaque verbe conjugué.',
          `Relève-les : ${listeVerbes(e.verbes)}.`,
          `Remarque le sujet commun « ${e.sujet} » : il vaut pour chaque verbe.`,
          `Réponds : **${n}** propositions.`,
        ],
      };
    }
    default: {
      const [e1, e2] = pickN(rng, ELLIPSES, 2);
      const s = rng.pick(SIMPLES);
      if (!e1 || !e2) throw new Error('banque vide');
      const [i1, i2, i3] = rng.shuffle([0, 1, 2]);
      const lignes = [e1.texte, s.texte, e2.texte];
      const nombres = [e1.verbes.length, 1, e2.verbes.length];
      const ordre = [i1 ?? 0, i2 ?? 1, i3 ?? 2];
      const textes = ordre.map((i) => at(lignes, i));
      const attendu = ordre.map((i) => String(at(nombres, i)));
      const sujetDe = ordre.indexOf(0) + 1;
      return {
        prompt: `Lis le document. Écris en chiffres le nombre de propositions de chaque ligne, puis le groupe sujet commun aux propositions de la ligne ${sujetDe}.`,
        figure: document('Journal d’une sortie', textes),
        answer: {
          kind: 'cloze',
          parts: segments(['Ligne 1 : ', 'Ligne 2 : ', 'Ligne 3 : ', `Sujet de la ligne ${sujetDe} : `]),
          blanks: [...saisies(attendu), saisieSujet(e1.sujet)],
        },
        hint: 'Compte les verbes conjugués ligne par ligne. Un sujet peut servir à plusieurs verbes.',
        steps: [
          'Compte les verbes conjugués, ligne par ligne.',
          `Relève ceux de la ligne ${sujetDe} : ${listeVerbes(e1.verbes)}.`,
          `Cherche leur sujet commun, écrit une seule fois : « ${e1.sujet} ».`,
          `Écris : **${attendu.join(', ')}** ; sujet **${e1.sujet}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 2. Phrase simple ou complexe ─────────────────────────

type Sorte = 'simple' | 'complexe';
const SORTES: readonly Sorte[] = ['simple', 'complexe'];

interface Analyse {
  readonly texte: string;
  readonly verbes: readonly string[];
}
const COMPLEXES: readonly Analyse[] = [
  ...COORDONNEES.map((c) => ({ texte: texteCoord(c), verbes: [c.a.v, c.b.v] })),
  ...JUXTAPOSEES.map((j) => ({ texte: texteJuxta(j), verbes: [j.a.v, j.b.v] })),
  ...SUBORD.map((x) => ({ texte: texteSubord(x), verbes: [x.principale.v, x.sub.v] })),
  ...ELLIPSES.map((e) => ({ texte: e.texte, verbes: e.verbes })),
  ...COMPLEXES_LONGUES,
];
const SIMPLES_A: readonly Analyse[] = SIMPLES.map((s) => ({ texte: s.texte, verbes: [s.verbe] }));
/** Niveau 1 : des phrases typiques, deux propositions au plus et courtes. */
const SIMPLES_N1: readonly Analyse[] = SIMPLES_TYPES.map((s) => ({ texte: s.texte, verbes: [s.verbe] }));
const COMPLEXES_N1: readonly Analyse[] = [
  ...COORDONNEES.map((c) => ({ texte: texteCoord(c), verbes: [c.a.v, c.b.v] })),
  ...JUXTAPOSEES.map((j) => ({ texte: texteJuxta(j), verbes: [j.a.v, j.b.v] })),
  ...SUB_FIN.map((x) => ({ texte: texteSubord(x), verbes: [x.principale.v, x.sub.v] })),
];
const sorteDe = (a: Analyse): Sorte => (a.verbes.length > 1 ? 'complexe' : 'simple');
const preuve = (a: Analyse): Rich =>
  a.verbes.length > 1
    ? `Verbes conjugués ${listeVerbes(a.verbes)} : ${a.verbes.length} propositions, donc phrase complexe.`
    : `Un seul verbe conjugué (« ${at(a.verbes, 0)} ») : une proposition, donc phrase simple.`;
/** Bulle qui fait relever les verbes d'une phrase. */
const releve = (a: Analyse): Rich =>
  a.verbes.length > 1
    ? `Relève ${listeVerbes(a.verbes)} : ${a.verbes.length} propositions.`
    : `Relève le seul verbe conjugué « ${at(a.verbes, 0)} » : une proposition.`;
const regle = (a: Analyse): Rich =>
  a.verbes.length > 1
    ? 'Retiens : au moins deux propositions font une phrase complexe.'
    : 'Retiens : une seule proposition fait une phrase simple.';

/**
 * Une phrase de la sorte demandée et trois de l’autre sorte. Le rang de longueur de la bonne réponse (de la plus
 * courte à la plus longue) est tiré d’abord : la longueur ne prédit rien.
 */
function parLongueur(rng: Rng, cherchee: Sorte): { bon: Analyse; faux: Analyse[] } {
  const [bons, autres] = cherchee === 'simple' ? [SIMPLES_A, COMPLEXES] : [COMPLEXES, SIMPLES_A];
  const rang = rng.int(0, 3);
  const plusCourtes = (a: Analyse) => autres.filter((x) => x.texte.length < a.texte.length);
  const plusLongues = (a: Analyse) => autres.filter((x) => x.texte.length > a.texte.length);
  const bon = rng.pick(bons.filter((a) => plusCourtes(a).length >= rang && plusLongues(a).length >= 3 - rang));
  return { bon, faux: [...pickN(rng, plusCourtes(bon), rang), ...pickN(rng, plusLongues(bon), 3 - rang)] };
}

/** Phrases pièges du niveau 4, rangées par nombre de propositions, avec les erreurs possibles expliquées. */
interface Cas extends Analyse {
  readonly pieges: readonly (readonly [number, Rich])[];
}
const cas = (a: Analyse, pieges: Cas['pieges']): Cas => ({ texte: a.texte, verbes: a.verbes, pieges });
const deux = (texte: string, verbes: readonly string[], une: Rich, trois: Rich): Cas =>
  cas({ texte, verbes }, [
    [1, une],
    [3, trois],
  ]);
const trois = (a: Analyse): Cas =>
  cas(a, [
    [2, 'Tu en as oublié une : chaque verbe conjugué forme une proposition, même sans sujet répété.'],
    [1, 'Une seule phrase peut contenir plusieurs propositions : compte les verbes conjugués.'],
    [4, 'Tu en as compté une de trop : un nom ou un mot de liaison ne forme pas de proposition.'],
  ]);

const PIEGES: readonly (readonly Cas[])[] = [
  SIMPLES.flatMap((s) =>
    s.piege === undefined
      ? []
      : [
          cas({ texte: s.texte, verbes: [s.verbe] }, [
            [2, `Un seul verbe conjugué (« ${s.verbe} »). ${s.piege}`],
            [3, 'Compte les verbes conjugués : les noms et les groupes de mots ne comptent pas.'],
          ]),
        ],
  ),
  [
    ...SUB_DEBUT.map((x) =>
      deux(
        texteSubord(x),
        [x.sub.v, x.principale.v],
        `La subordonnée en tête, « ${subTexte(x)} », a son propre verbe : elle compte comme une proposition.`,
        `« ${x.mot} » et la virgule n’ajoutent pas de proposition : il n’y a que deux verbes conjugués.`,
      ),
    ),
    ...JUXTAPOSEES.map((j) =>
      deux(
        texteJuxta(j),
        [j.a.v, j.b.v],
        `Le signe de ponctuation (${NOM_SIGNE[j.signe]}) sépare ici deux propositions, chacune avec son verbe.`,
        'Il n’y a que deux verbes conjugués : un nom ou un complément ne forme pas de proposition.',
      ),
    ),
    ...DOUBLES.map((d) =>
      deux(
        d.texte,
        [d.verbe1, d.verbe2],
        `« ${d.props} » relie deux propositions : « ${d.verbe1} » et « ${d.verbe2} » sont deux verbes conjugués.`,
        `« ${d.noms} » relie seulement deux noms : cela ne crée pas de proposition.`,
      ),
    ),
    ...ELLIPSES.filter((e) => e.verbes.length === 2).map((e) =>
      deux(
        e.texte,
        e.verbes,
        'Le sujet n’est écrit qu’une fois, mais chaque verbe conjugué forme une proposition.',
        'Il n’y a que deux verbes conjugués : un nom ne forme pas de proposition.',
      ),
    ),
  ],
  [...ELLIPSES.filter((e) => e.verbes.length === 3), ...MIXTES].map(trois),
];

function simpleComplexeDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
    case 2: {
      const cherchee = rng.pick(SORTES);
      const tirage = () => {
        if (level === 2) return parLongueur(rng, cherchee);
        const [bons, autres] = cherchee === 'simple' ? [SIMPLES_N1, COMPLEXES_N1] : [COMPLEXES_N1, SIMPLES_N1];
        return { bon: rng.pick(bons), faux: pickN(rng, autres, 2) };
      };
      const { bon, faux } = tirage();
      const { answer, traps } = choice(
        rng,
        bon.texte,
        faux.map((f) => ({ label: f.texte, why: preuve(f) })),
      );
      const question = `Quelle phrase est une phrase ${cherchee} ?`;
      return {
        prompt: level === 1 ? question : `La longueur ne compte pas. ${question}`,
        answer,
        traps,
        hint: 'Compte les propositions : une par verbe conjugué.',
        steps: ['Compte les verbes conjugués de chaque phrase.', regle(bon), releve(bon), `Choisis : **${bon.texte}**`],
      };
    }
    case 3: {
      const a = rng.pick(rng.int(0, 1) === 0 ? SIMPLES_A : COMPLEXES);
      const n = a.verbes.length;
      return {
        prompt: `Lis « ${a.texte} » Compte ses propositions, puis choisis : simple ou complexe.`,
        answer: {
          kind: 'cloze',
          parts: segments(['Nombre de propositions (en chiffres) : ', 'C’est une phrase ']),
          blanks: [...saisies([String(n)]), ...listes(SORTES, [sorteDe(a)])],
        },
        hint: 'Trouve d’abord chaque verbe conjugué : il forme une proposition.',
        steps: [
          'Cherche chaque verbe conjugué.',
          releve(a),
          regle(a),
          `Écris **${n}**, puis choisis **${sorteDe(a)}**.`,
        ],
      };
    }
    case 4: {
      // Le nombre de propositions est tiré d’abord : 1, 2 et 3 sont aussi fréquents.
      const a = rng.pick(rng.pick(PIEGES));
      const n = a.verbes.length;
      return {
        prompt: `Combien de propositions contient « ${a.texte} » ? Écris le nombre en chiffres.`,
        answer: num(n),
        traps: numTraps(r(n), a.pieges),
        hint: 'Compte les verbes conjugués, pas les mots « et » ni les virgules.',
        steps: [
          'Compte seulement les verbes conjugués.',
          releve(a),
          'Retiens : chaque verbe conjugué forme une proposition.',
          `Réponds : **${n}**.`,
        ],
      };
    }
    default: {
      const lignes = rng.shuffle([...pickN(rng, SIMPLES_A, 2), ...pickN(rng, COMPLEXES, 2)]);
      const total = lignes.reduce((s, a) => s + a.verbes.length, 0);
      return {
        prompt: 'Lis le document. Indique la nature de chaque phrase, puis le nombre total de propositions.',
        figure: document(
          'Notes d’une visite',
          lignes.map((a) => a.texte),
        ),
        answer: {
          kind: 'cloze',
          parts: segments(['Ligne 1 : ', 'Ligne 2 : ', 'Ligne 3 : ', 'Ligne 4 : ', 'Total des propositions : ']),
          blanks: [...listes(SORTES, lignes.map(sorteDe)), ...saisies([String(total)])],
        },
        hint: 'Repère chaque verbe conjugué, ligne par ligne, avant d’additionner.',
        steps: [
          'Compte les verbes conjugués de chaque ligne.',
          `Note ces nombres : ${lignes.map((a, i) => `ligne ${i + 1}, ${a.verbes.length}`).join(' ; ')}.`,
          'Choisis « simple » pour un verbe, « complexe » pour plusieurs. Additionne ensuite les nombres.',
          `Réponds : **${lignes.map(sorteDe).join(', ')}** ; total **${total}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 3. La juxtaposition ─────────────────────────

const SIGNES: readonly Signe[] = [',', ';', ':'];

function juxtapositionDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return quellePhrase(
        rng,
        unJuxta(rng),
        [unCoord(rng), unSimple(rng, SIMPLES_TYPES)],
        'Quelle phrase contient deux propositions juxtaposées ?',
        'Cherche un signe entre les propositions, sans conjonction.',
      );
    case 2:
      return quellePhrase(
        rng,
        unJuxta(rng),
        [unSub(rng, SUB_DEBUT), unCoord(rng), unSimple(rng)],
        'Attention à la virgule ! Dans quelle phrase les propositions sont-elles juxtaposées ?',
        'Cherche un signe entre les propositions, sans conjonction.',
      );
    case 3: {
      const j = rng.pick(JUXTAPOSEES);
      const noms = SIGNES.map((s) => NOM_SIGNE[s]);
      return {
        prompt: `Lis « ${texteJuxta(j)} » Choisis le signe entre les propositions, puis écris le second verbe.`,
        answer: {
          kind: 'cloze',
          parts: segments(['Les propositions sont séparées par ', 'Verbe de la seconde proposition : ']),
          blanks: [...listes(noms, [NOM_SIGNE[j.signe]]), saisieVerbe(j.b.v)],
        },
        hint: 'Cherche le signe placé entre les deux verbes conjugués.',
        steps: [
          DEUX_VERBES,
          `Sépare les propositions : « ${propTexte(j.a)} » et « ${propTexte(j.b)} ».`,
          'Regarde le signe placé entre elles.',
          `Réponds : **${NOM_SIGNE[j.signe]}**, puis **${j.b.v}**.`,
        ],
      };
    }
    case 4: {
      const c = rng.pick(COORDONNEES.filter((x) => x.mot === 'et' || x.mot === 'mais' || x.mot === 'car'));
      const a = maj(propTexte(c.a));
      const b = propTexte(c.b);
      const bon = `${a} ; ${b}.`;
      const accepted = [bon, `${a}; ${b}.`, `${a};${b}.`, `${a} ;${b}.`].flatMap(avecVariantes);
      return {
        prompt: `Écris cette phrase en juxtaposant les propositions avec un point-virgule, sans conjonction : « ${texteCoord(c)} »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [`${a} ; ${c.mot} ${b}.`, `Enlève « ${c.mot} » : la juxtaposition se passe de conjonction.`],
          [`${a}, ${c.mot} ${b}.`, 'La phrase reste coordonnée : retire la conjonction et mets un point-virgule.'],
          [`${a}. ${maj(b)}.`, 'Tu as fait deux phrases : on veut une seule phrase, avec un point-virgule.'],
        ]),
        hint: 'Garde les deux propositions telles quelles ; change seulement ce qui les relie.',
        steps: [
          `Repère la conjonction « ${c.mot} ».`,
          'Enlève ce mot et garde les deux propositions.',
          'Place un point-virgule entre elles.',
          `Écris : **${bon}**`,
        ],
      };
    }
    default: {
      const lignes = rng.shuffle([unJuxta(rng), unCoord(rng), unSub(rng, SUB_DEBUT), unSimple(rng)]);
      const options = [...MODES, AUCUN];
      const rang = (mode: Exemple['mode']) => lignes.findIndex((e) => e.mode === mode);
      const motDe = (mode: Mode) => at(lignes, rang(mode)).mot ?? '';
      return {
        prompt:
          'Lis le document. Pour chaque ligne, indique comment les propositions sont assemblées (ou « phrase simple »).',
        figure: document(
          'Récit d’une soirée',
          lignes.map((e) => e.texte),
        ),
        answer: {
          kind: 'cloze',
          parts: segments(['Ligne 1 : ', 'Ligne 2 : ', 'Ligne 3 : ', 'Ligne 4 : ']),
          blanks: listes(
            options,
            lignes.map((e) => e.mode),
          ),
        },
        hint: 'Compte les verbes, puis regarde le signe ou le mot placé entre les propositions.',
        steps: [
          `Compte les verbes : la ligne ${rang(AUCUN) + 1} en a un seul.`,
          `Regarde la ligne ${rang('juxtaposition') + 1} : un signe seul sépare les propositions.`,
          `Compare « ${motDe('coordination')} », qui coordonne, et « ${motDe('subordination')} », qui subordonne.`,
          `Réponds : **${lignes.map((e) => e.mode).join(', ')}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 4. La coordination ─────────────────────────

const RELIE = ['deux groupes nominaux', 'deux propositions'] as const;
const CHERCHE_LISTE = `Cherche entre eux un mot de la liste : ${LISTE}.`;

function coordinationDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return quellePhrase(
        rng,
        unCoord(rng),
        [unJuxta(rng), unSimple(rng, SIMPLES_TYPES)],
        'Quelle phrase contient deux propositions coordonnées ?',
        CHERCHE_LISTE,
      );
    case 2: {
      const noms = rng.pick(SIMPLES.filter((s) => / et | ou /.test(s.texte)));
      return quellePhrase(
        rng,
        unCoord(rng),
        [
          {
            ...exSimple(noms.texte, noms.verbe),
            pourquoi: `Un seul verbe conjugué (« ${noms.verbe} ») : « et » relie ici seulement des mots ou des groupes de mots.`,
          },
          unSub(rng),
          unJuxta(rng),
        ],
        'Attention : « et » relie parfois seulement des mots. Quelle phrase coordonne deux propositions ?',
        CHERCHE_LISTE,
      );
    }
    case 3: {
      const c = rng.pick(COORDONNEES);
      return {
        prompt: `Lis « ${texteCoord(c)} » Écris la conjonction de coordination et le second verbe.`,
        answer: {
          kind: 'cloze',
          parts: segments(['Conjonction de coordination : ', 'Verbe de la seconde proposition : ']),
          blanks: [saisieMot(c.mot), saisieVerbe(c.b.v)],
        },
        hint: 'Cherche le petit mot placé entre les deux propositions.',
        steps: [
          DEUX_VERBES,
          CHERCHE_LISTE,
          `Lis la seconde proposition : « ${propTexte(c.b)} ».`,
          `Écris : **${c.mot}**, puis **${c.b.v}**.`,
        ],
      };
    }
    case 4: {
      const d = rng.pick(DOUBLES);
      const [m1, m2] = d.nomsDabord ? [d.noms, d.props] : [d.props, d.noms];
      const attendu = d.nomsDabord ? [at(RELIE, 0), at(RELIE, 1)] : [at(RELIE, 1), at(RELIE, 0)];
      return {
        prompt: `Lis « ${d.texte} » Choisis ce que relie chacune des deux conjonctions de coordination.`,
        answer: {
          kind: 'cloze',
          parts: segments([`La première (« ${m1} ») relie `, `La seconde (« ${m2} ») relie `]),
          blanks: listes(RELIE, attendu),
        },
        hint: 'Regarde ce qui se trouve de chaque côté du mot : un nom, ou un groupe avec un verbe conjugué ?',
        steps: [
          'Regarde les mots placés de chaque côté des conjonctions.',
          `Observe « ${d.noms} » : ce mot relie seulement deux groupes nominaux.`,
          `Observe « ${d.props} » : il relie les propositions de « ${d.verbe1} » et « ${d.verbe2} ».`,
          `Réponds, dans l’ordre : **${attendu.join(', ')}**.`,
        ],
      };
    }
    default: {
      const lignes = pickN(rng, DOUBLES, 3);
      return {
        prompt:
          'Lis le document. Pour chaque ligne, écris la conjonction qui relie deux propositions, puis le verbe de la seconde proposition.',
        figure: document(
          'Carnet de randonnée',
          lignes.map((d) => d.texte),
        ),
        answer: {
          kind: 'cloze',
          parts: segments(lignes.flatMap((_, i) => [`Ligne ${i + 1}, conjonction : `, `Ligne ${i + 1}, verbe : `])),
          blanks: lignes.flatMap((d) => [saisieMot(d.props), saisieVerbe(d.verbe2)]),
        },
        hint: 'Repère les verbes conjugués : un mot placé entre deux simples noms ne compte pas ici.',
        steps: [
          'Repère les deux verbes conjugués de chaque ligne.',
          'Écarte le mot qui relie seulement deux groupes nominaux.',
          'Garde la conjonction entre les propositions, puis relève le second verbe.',
          `Écris : **${lignes.map((d) => `${d.props} (${d.verbe2})`).join(', ')}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 5. La subordination ─────────────────────────

function subordinationDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return quellePhrase(
        rng,
        unSub(rng, SUB_FIN),
        [unJuxta(rng), unCoord(rng)],
        'Quelle phrase contient une proposition subordonnée ?',
        'Cherche la proposition qui dépend de l’autre.',
      );
    case 2: {
      const x = rng.pick(SUB_FIN);
      const bon = subTexte(x);
      const { answer, traps } = choice(rng, bon, [
        { label: principaleTexte(x), why: 'C’est la proposition principale : la subordonnée dépend d’elle.' },
        { label: propTexte(x.sub), why: `Il manque « ${x.mot} » : la subordonnée commence par ce mot.` },
        {
          label: `${principaleTexte(x)} ${x.mot}`,
          why: `« ${x.mot} » appartient à la subordonnée, pas à la principale.`,
        },
      ]);
      return {
        prompt: `Quelle est la proposition subordonnée de « ${texteSubord(x)} » ?`,
        answer,
        traps,
        hint: 'Elle commence par le mot qui la fait dépendre de l’autre proposition.',
        steps: [
          DEUX_VERBES,
          `Cherche « ${x.mot} » : ce mot ouvre la subordonnée.`,
          'Garde ce mot et toute la proposition qui le suit.',
          `Choisis : **${bon}**.`,
        ],
      };
    }
    case 3: {
      const x = rng.pick(SUB_FIN);
      return {
        prompt: `Lis « ${texteSubord(x)} » Écris la conjonction de subordination et le verbe de la subordonnée.`,
        answer: {
          kind: 'cloze',
          parts: segments(['Conjonction de subordination : ', 'Verbe de la proposition subordonnée : ']),
          blanks: [saisieMot(x.mot), saisieVerbe(x.sub.v)],
        },
        hint: 'La conjonction de subordination se place au début de la proposition qui dépend de l’autre.',
        steps: [
          DEUX_VERBES,
          'Cherche le mot qui fait dépendre une proposition de l’autre.',
          `Lis la subordonnée « ${subTexte(x)} » et repère son verbe.`,
          `Écris : **${x.mot}**, puis **${x.sub.v}**.`,
        ],
      };
    }
    case 4: {
      const x = rng.pick(SUB_DEBUT);
      const bon = principaleTexte(x);
      const accepted = [bon, `${bon}.`];
      return {
        prompt: `Écris la proposition principale de cette phrase : « ${texteSubord(x)} »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [subTexte(x), 'C’est la subordonnée : elle commence par la conjonction et dépend de l’autre.'],
          [propTexte(x.sub), 'Cette suite appartient à la subordonnée : cherche l’autre proposition.'],
          [texteSubord(x), 'Tu as recopié la phrase entière : écris seulement la proposition principale.'],
        ]),
        hint: 'La subordonnée est ici en tête de phrase. Cherche la proposition qui reste après la virgule.',
        steps: [
          `Repère « ${x.mot} » au début : il ouvre la subordonnée.`,
          `Enlève « ${subTexte(x)} » : la virgule termine cette subordonnée.`,
          'Garde la proposition qui reste : elle ne dépend pas de l’autre.',
          `Écris : **${bon}**.`,
        ],
      };
    }
    default: {
      const cible = rng.pick(SUBORD);
      const lignes = rng.shuffle([exSub(cible), unCoord(rng), unJuxta(rng)]);
      const rang = (mode: Mode) => lignes.findIndex((e) => e.mode === mode);
      const ligne = rang('subordination') + 1;
      return {
        prompt: `Lis le document. Indique le mode d’assemblage de chaque ligne, puis écris la conjonction de subordination de la ligne ${ligne}.`,
        figure: document(
          'Chronique du port',
          lignes.map((e) => e.texte),
        ),
        answer: {
          kind: 'cloze',
          parts: segments(['Ligne 1 : ', 'Ligne 2 : ', 'Ligne 3 : ', `Conjonction de la ligne ${ligne} : `]),
          blanks: [
            ...listes(
              MODES,
              lignes.map((e) => e.mode),
            ),
            saisieMot(cible.mot),
          ],
        },
        hint: 'Une subordonnée peut ouvrir ou terminer la phrase. Cherche le mot qui la fait dépendre de l’autre.',
        steps: [
          `Repère la ligne ${ligne} : « ${cible.mot} » ouvre une subordonnée.`,
          `Regarde la ligne ${rang('coordination') + 1} : « ${at(lignes, rang('coordination')).mot ?? ''} » coordonne.`,
          `Observe la ligne ${rang('juxtaposition') + 1} : un signe seul sépare les propositions.`,
          `Réponds : **${lignes.map((e) => e.mode).join(', ')}** ; **${cible.mot}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 6. Les conjonctions ─────────────────────────

const CLASSES_COURTES: readonly Classe6e[] = ['conjonction de coordination', 'conjonction de subordination'];
const CLASSES_MOTS: readonly Classe6e[] = [...CLASSES_COURTES, 'adverbe'];
const ROLES = ['relie deux propositions sur le même plan', 'fait entrer une subordonnée dans la principale'] as const;
const roleDe = (c: Classe6e) => (c === 'conjonction de coordination' ? at(ROLES, 0) : at(ROLES, 1));
const lien = (mot: string) => (classeDe(mot) === 'conjonction de coordination' ? 'coordination' : 'subordination');
const COMPARE_LISTE = (mot: string): Rich => `Compare « ${mot} » avec la liste : ${LISTE}.`;
const whyClasse = (mot: string): Rich =>
  classeDe(mot) === 'conjonction de coordination'
    ? `« ${mot} » est dans la liste mais, ou, et, or, ni, car : c’est une conjonction de coordination.`
    : `« ${mot} » fait entrer une proposition subordonnée dans la principale : c’est une conjonction de subordination.`;

interface Lien {
  readonly texte: string;
  readonly mot: string;
}
const LIENS_COORD: readonly Lien[] = COORDONNEES.map((c) => ({ texte: texteCoord(c), mot: c.mot }));
const LIENS_SUB: readonly Lien[] = SUBORD.map((x) => ({ texte: texteSubord(x), mot: x.mot }));
const LIENS: readonly Lien[] = [...LIENS_COORD, ...LIENS_SUB];
/** Mots sans autre classe possible hors contexte (« si », « que », « or » ou « car » en auraient une). */
const MOTS_COORD = ['mais', 'ou', 'et', 'ni'];
const MOTS_SUB = ['lorsque', 'parce que', 'puisque', 'dès que'];

function conjonctionsDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const l = rng.pick(LIENS);
      const classe = classeDe(l.mot);
      const { answer, traps } = choice(rng, classe, [
        { label: CLASSES_COURTES.find((c) => c !== classe) ?? '', why: whyClasse(l.mot) },
        { label: 'déterminant', why: 'Un déterminant se place devant un nom, comme « le » ou « une ».' },
      ]);
      return {
        prompt: `Lis « ${l.texte} » Choisis la classe de « ${l.mot} ».`,
        answer,
        traps,
        hint: 'Récite la liste des conjonctions de coordination. Ce mot y figure-t-il ?',
        steps: [
          `Retiens la liste de coordination : ${LISTE}.`,
          `Cherche « ${l.mot} » dans cette liste.`,
          classe === 'conjonction de coordination'
            ? 'Remarque que ce mot y figure : il coordonne.'
            : 'Remarque que ce mot n’y figure pas : ici, il ouvre une subordonnée.',
          `Choisis : « ${l.mot} » est une **${classe}**.`,
        ],
      };
    }
    case 2: {
      const bon = rng.pick(LIENS_SUB);
      const faux = pickN(rng, LIENS_COORD, 3);
      const { answer, traps } = choice(
        rng,
        bon.texte,
        faux.map((f) => ({ label: f.texte, why: whyClasse(f.mot) })),
      );
      return {
        prompt: 'Quelle phrase contient une conjonction de subordination ?',
        answer,
        traps,
        hint: 'Écarte d’abord les phrases qui contiennent un mot de la liste de coordination.',
        steps: [
          `Retiens la liste de coordination : ${LISTE}.`,
          'Écarte les phrases reliées par un mot de cette liste.',
          `Repère « ${bon.mot} » : ce mot fait dépendre une proposition de l’autre.`,
          `Choisis : **${bon.texte}**`,
        ],
      };
    }
    case 3: {
      const l = rng.pick(LIENS);
      const classe = classeDe(l.mot);
      return {
        prompt: `Trouve la conjonction qui relie les propositions : « ${l.texte} »`,
        answer: {
          kind: 'cloze',
          parts: segments(['Conjonction : ', 'C’est une ', 'Son rôle : elle ']),
          blanks: [saisieMot(l.mot), ...listes(CLASSES_COURTES, [classe]), ...listes(ROLES, [roleDe(classe)])],
        },
        hint: 'Cherche entre les deux verbes conjugués, ou au début de la phrase.',
        steps: [
          'Cherche le mot qui unit les deux propositions.',
          COMPARE_LISTE(l.mot),
          classe === 'conjonction de coordination'
            ? 'Retiens : la coordination garde les deux propositions sur le même plan.'
            : 'Retiens : la subordination fait dépendre une proposition de l’autre.',
          `Réponds : **${l.mot}**, **${classe}**, **${roleDe(classe)}**.`,
        ],
      };
    }
    case 4: {
      const sc = rng.pick(['adverbe', 'mixte'] as const);
      if (sc === 'adverbe') {
        const choisis = rng.shuffle(['donc', ...pickN(rng, MOTS_COORD, 2), ...pickN(rng, MOTS_SUB, 2)]);
        return {
          prompt: `Classe chacun de ces mots : ${choisis.map((m) => `« ${m} »`).join(', ')}. Attention : l’un d’eux n’est pas une conjonction.`,
          answer: {
            kind: 'cloze',
            parts: segments(choisis.map((m) => `« ${m} » : `)),
            blanks: listes(CLASSES_MOTS, choisis.map(classeDe)),
          },
          hint: 'Récite la liste de coordination. L’un de ces mots, souvent confondu avec elle, peut se déplacer.',
          steps: [
            `Retiens la liste de coordination : ${LISTE}.`,
            'Écarte « donc » : ce mot fonctionne comme un adverbe.',
            'Classe les autres mots hors de la liste en subordination.',
            `Réponds : **${choisis.map((m) => `${m} : ${classeDe(m)}`).join(' ; ')}**.`,
          ],
        };
      }
      const m = rng.pick(MIXTES);
      return {
        prompt: `Cette phrase contient une conjonction de chaque sorte. Écris-les : « ${m.texte} »`,
        answer: {
          kind: 'cloze',
          parts: segments(['Conjonction de subordination : ', 'Conjonction de coordination : ']),
          blanks: [saisieMot(m.subordination), saisieMot(m.coordination)],
        },
        hint: 'L’une ouvre une subordonnée ; l’autre appartient à la liste de coordination.',
        steps: [
          'Repère chaque verbe conjugué.',
          `Cherche « ${m.subordination} » : ce mot ouvre une subordonnée.`,
          `Trouve « ${m.coordination} » dans la liste : ${LISTE}.`,
          `Écris : **${m.subordination}**, puis **${m.coordination}**.`,
        ],
      };
    }
    default: {
      const deux = [rng.pick(LIENS_COORD), rng.pick(LIENS_SUB)];
      const troisieme = rng.pick(LIENS.filter((l) => !deux.includes(l)));
      const lignes = rng.shuffle([...deux, troisieme]);
      return {
        prompt: 'Lis le document. Pour chaque ligne, écris la conjonction et indique son rôle.',
        figure: document(
          'Bulletin du club nature',
          lignes.map((l) => l.texte),
        ),
        answer: {
          kind: 'cloze',
          parts: segments(lignes.flatMap((_, i) => [`Ligne ${i + 1}, conjonction : `, `Ligne ${i + 1}, rôle : `])),
          blanks: lignes.flatMap((l) => [saisieMot(l.mot), ...listes(ROLES, [roleDe(classeDe(l.mot))])]),
        },
        hint: 'Trouve le mot qui relie, puis demande-toi : coordination ou subordination ?',
        steps: [
          'Cherche dans chaque ligne le mot qui unit les propositions.',
          `Compare-le avec la liste : ${LISTE}.`,
          'Choisis la coordination pour un mot de la liste, sinon la subordination.',
          `Réponds : **${lignes.map((l) => `${l.mot} (${lien(l.mot)})`).join(', ')}**.`,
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
  lesson: {
    memo: n.memo,
    source: programme(n.factId),
    sources: [...new Set([...sourcesPhraseComplexe6e(n.factId, ...n.faits), n.sens.source])],
  },
  generate: n.generate,
});

export const F6_PHRASE_COMPLEXE: readonly Skill[] = [
  skill({
    id: 'f6-proposition',
    title: 'La proposition',
    memo: [
      'Une **proposition** réunit un **groupe sujet** et un **groupe verbal** avec un **verbe conjugué** : « la marée monte ».',
      'Un même sujet peut servir deux fois : « Il arrive et repart » contient deux propositions.',
    ],
    sens: SENS_PHRASE_COMPLEXE_6E.proposition,
    factId: 'notion-programme',
    faits: ['proposition', 'proposition-ponctuation', 'sujet-ellipse', 'accord-programme'],
    generate: propositionDraft,
  }),
  skill({
    id: 'f6-phrase-simple-complexe',
    title: 'Phrase simple ou phrase complexe',
    memo: [
      'La **phrase simple** a une seule **proposition** : « Le chien et le chat dorment. »',
      'La **phrase complexe** en a au moins deux : « Le chat dort et le chien joue. »',
      'Compte les verbes conjugués, pas la longueur.',
    ],
    sens: SENS_PHRASE_COMPLEXE_6E.simpleComplexe,
    factId: 'reperage-programme',
    faits: ['simple-complexe', 'proposition', 'sujet-ellipse'],
    generate: simpleComplexeDraft,
  }),
  skill({
    id: 'f6-juxtaposition',
    title: 'La juxtaposition',
    memo: [
      'La **juxtaposition** place côte à côte des **propositions indépendantes**, sans conjonction de coordination.',
      'Cherche une virgule, un point-virgule ou deux points : « La cloche sonne, les élèves sortent. »',
      'Après « Quand il pleut », la virgule ne juxtapose pas : « quand » ouvre une **subordonnée**.',
    ],
    sens: SENS_PHRASE_COMPLEXE_6E.juxtaposition,
    factId: 'articulation-programme',
    faits: ['approfondir-programme', 'independantes', 'juxtaposition', 'plus-de-deux', 'deux-types', 'subordonnee'],
    generate: juxtapositionDraft,
  }),
  skill({
    id: 'f6-coordination',
    title: 'La coordination',
    memo: [
      'La **coordination** relie deux propositions **sur le même plan** par une **conjonction de coordination**.',
      'Retiens la liste : mais, ou, et, or, ni, car.',
      'Ces mots relient aussi de simples mots, comme dans « léger et chaud ».',
    ],
    sens: SENS_PHRASE_COMPLEXE_6E.coordination,
    factId: 'approfondir-programme',
    faits: ['independantes', 'coordination-mot', 'coordination-liste', 'plus-de-deux', 'donc'],
    generate: coordinationDraft,
  }),
  skill({
    id: 'f6-subordination',
    title: 'La subordination',
    memo: [
      'La **proposition subordonnée** est incluse dans la **proposition principale** et dépend d’elle.',
      'Pour la **subordination**, un mot comme « quand » ouvre souvent la subordonnée : « Je rentre quand la nuit tombe. »',
      'La subordonnée peut aussi commencer la phrase.',
    ],
    sens: SENS_PHRASE_COMPLEXE_6E.subordination,
    factId: 'approfondir-programme',
    faits: [
      'deux-types',
      'subordonnee',
      'subordination-mot',
      'subordination-temps',
      'subordination-cause',
      'subordination-hypothese',
      'subordination-que',
    ],
    generate: subordinationDraft,
  }),
  skill({
    id: 'f6-conjonctions',
    title: 'Conjonction de coordination ou de subordination',
    memo: [
      'La **conjonction de coordination** (mais, ou, et, or, ni, car) relie sur le même plan.',
      'La **conjonction de subordination** (quand, si, parce que, que…) fait entrer une subordonnée dans la principale.',
      '« donc » n’est pas une conjonction de coordination : c’est un **adverbe**.',
    ],
    sens: SENS_PHRASE_COMPLEXE_6E.conjonctions,
    factId: 'roles-programme',
    faits: [
      'coordination-mot',
      'coordination-liste',
      'subordination-mot',
      'subordination-temps',
      'subordination-cause',
      'subordination-hypothese',
      'subordination-que',
      'donc',
    ],
    generate: conjonctionsDraft,
  }),
];
