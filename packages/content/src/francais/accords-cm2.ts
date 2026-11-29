import { choice } from '../build.ts';
import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, Skill } from '../types.ts';
import {
  SUJETS_PARTICIPE,
  SUJETS_PARTICIPE_PIEGES,
  accorderParticipe,
  type Genre,
  type Nombre,
  type SujetAccorde,
  type VerbeEtre,
} from './accords.donnees.ts';
import {
  ADJ_REGULIERS,
  ATTRIBUTS_ELOIGNES,
  AUTEURS,
  ELOIGNES,
  FAITS_MEMO_FORMES,
  FEMININS_COURANTS,
  FEMININS_RARES,
  INVERSES_PIEGES,
  INVERSES_SIMPLES,
  OBJETS,
  OBJETS_AVOIR,
  PHRASES_FORMES,
  PLURIELS_COURANTS,
  PLURIELS_RARES,
  SENS_ACCORDS_CM2,
  SUJETS_APRES,
  VERBES_APRES,
  VERBES_ATTRIBUTIFS,
  VERBES_ETRE_CM2,
  avecPronom,
  faitAccordCm2,
  forme,
  formeParticuliere,
  sansPronom,
  sourcesAccordsCm2,
  textePhrase,
  verbeEtre,
  verbeFaux,
  verbeJuste,
  type Adj,
  type Auteur,
  type Forme,
  type Objet,
  type PhraseVerbe,
  type VerbeAttributif,
} from './accords-cm2.donnees.ts';
import { appariement, at, document, pickN, textTraps } from './outils.ts';

/**
 * Chapitre « Les accords » (CM2). Programme de français du cycle 3 (BO du 17 avril 2025),
 * cours moyen deuxième année : « Acquérir l’orthographe grammaticale ».
 */
const programme = (id: string) =>
  `Programme de français du cycle 3 (BO du 17 avril 2025), CM2 — « ${faitAccordCm2(id).citation} »`;

const maj = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const GENRES: Record<Genre, string> = { m: 'masculin', f: 'féminin' };
const NOMBRES: Record<Nombre, string> = { sg: 'singulier', pl: 'pluriel' };
const categorie = (g: Genre, n: Nombre) => `${GENRES[g]} ${NOMBRES[n]}`;
const CATEGORIES: readonly (readonly [Genre, Nombre])[] = [
  ['m', 'sg'],
  ['f', 'sg'],
  ['m', 'pl'],
  ['f', 'pl'],
];

/** Texte à trous « Ligne 1 : [..] [..]. Ligne 2 : … » : un groupe de réponses par ligne. */
const parLignes = (groupes: readonly (readonly (string | readonly string[])[])[]) => ({
  kind: 'cloze' as const,
  parts: [...groupes.flatMap((g, i) => g.map((_, j) => (j > 0 ? ' ' : `${i > 0 ? '. ' : ''}Ligne ${i + 1} : `))), '.'],
  // Un trou peut admettre plusieurs écritures : la première est celle de la correction.
  blanks: groupes.flat().map((a) => ({ mode: 'text' as const, accepted: [a].flat() })),
});

// ───────────────────────── 1. Accord sujet-verbe ─────────────────────────

const chercher = (p: PhraseVerbe) =>
  `Trouve le sujet du verbe « ${p.infinitif} ». Demande-toi « qui est-ce qui ${p.formes[0]} ? ».`;
const trouver = (p: PhraseVerbe) => `Repère le nom noyau du sujet, « ${p.noyau} ». Il est au ${NOMBRES[p.nombre]}.`;
const motifVerbe = (p: PhraseVerbe) =>
  `C’est « ${p.noyau} » qui commande : il est ${NOMBRES[p.nombre]}. Le verbe s’écrit « ${verbeJuste(p)} ».`;

const piegesVerbe = (p: PhraseVerbe): (readonly [string, Rich])[] => [
  [verbeFaux(p), motifVerbe(p)],
  [p.infinitif, 'C’est l’infinitif : le verbe doit être conjugué.'],
];

function ecrireVerbe(p: PhraseVerbe, hint: string): QuestionDraft {
  const bon = verbeJuste(p);
  return {
    prompt: `Écris le verbe « ${p.infinitif} » au présent : « ${p.avant} … ${p.apres}. »`,
    answer: { kind: 'text', accepted: [bon] },
    traps: textTraps([bon], piegesVerbe(p)),
    hint,
    steps: [chercher(p), trouver(p), `Écris le verbe au ${NOMBRES[p.nombre]} : **${textePhrase(p, bon)}**`],
  };
}

function sujetVerbeDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick(INVERSES_SIMPLES);
      const bon = verbeJuste(p);
      const { answer, traps } = choice(
        rng,
        bon,
        piegesVerbe(p).map(([label, why]) => ({ label, why })),
      );
      return {
        prompt: `Le sujet est après le verbe. Choisis la bonne forme : « ${p.avant} … ${p.apres}. »`,
        answer,
        traps,
        hint: 'Regarde après le verbe : un seul ou plusieurs ?',
        steps: [chercher(p), trouver(p), `Choisis la forme au ${NOMBRES[p.nombre]} : **${textePhrase(p, bon)}**`],
      };
    }
    case 2: {
      const p = rng.pick([...INVERSES_PIEGES, ...ELOIGNES]);
      const phrase = textePhrase(p, verbeJuste(p));
      const { answer, traps } = choice(
        rng,
        p.noyau,
        p.autres.map((label) => ({
          label,
          why: `« ${label} » ne répond pas à la question « qui est-ce qui ${p.formes[0]} ? ».`,
        })),
      );
      return {
        prompt: `« ${phrase} » Quel mot commande l’accord du verbe ?`,
        answer,
        traps,
        hint: 'Pose la question « qui est-ce qui… ? » avec le verbe.',
        steps: [
          chercher(p),
          'Écarte les autres mots, même placés tout près du verbe.',
          `Choisis le nom noyau, qui commande le verbe : **${p.noyau}**.`,
        ],
      };
    }
    case 3:
      return ecrireVerbe(rng.pick(INVERSES_SIMPLES), 'Cherche le sujet après le verbe. Un seul ou plusieurs ?');
    case 4:
      return ecrireVerbe(
        rng.pick([...INVERSES_PIEGES, ...ELOIGNES]),
        'Attention au nom le plus proche du verbe : il peut te piéger. Cherche le nom noyau.',
      );
    default: {
      const lignes = rng.shuffle([...pickN(rng, INVERSES_PIEGES, 2), ...pickN(rng, ELOIGNES, 2)]);
      return {
        prompt: 'Lis le texte. Le verbe de chaque ligne est mal accordé. Écris-le correctement, au présent.',
        figure: document(
          'Reportage à corriger',
          lignes.map((p) => textePhrase(p, verbeFaux(p))),
        ),
        answer: parLignes(lignes.map((p) => [verbeJuste(p)])),
        hint: 'Sur chaque ligne, trouve d’abord le sujet. Il peut être après le verbe.',
        steps: [
          'Trouve le sujet de chaque ligne. Demande-toi « qui est-ce qui ? ».',
          `Repère chaque nom noyau : ${lignes.map((p) => `« ${p.noyau} », ${NOMBRES[p.nombre]}`).join(' ; ')}.`,
          `Écris les verbes accordés : **${lignes.map(verbeJuste).join(', ')}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 2. Accord de l'attribut du sujet ─────────────────────────

const donner = (noyau: string, g: Genre, n: Nombre) => `Regarde le nom « ${noyau} » : il est ${categorie(g, n)}.`;

const verbeAu = (formes: readonly [string, string], n: Nombre) => formes[n === 'sg' ? 0 : 1];

/** Écritures admises du verbe conjugué : la variante ne vaut qu'au singulier. */
const verbesAdmis = (v: VerbeAttributif, n: Nombre) => [
  verbeAu(v.formes, n),
  ...(n === 'sg' && v.variante ? [v.variante] : []),
];

const piegesAttribut = (a: Adj, noyau: string, g: Genre, n: Nombre): (readonly [string, Rich])[] =>
  CATEGORIES.filter(([cg, cn]) => forme(a, cg, cn) !== forme(a, g, n)).map(
    ([cg, cn]) =>
      [
        forme(a, cg, cn),
        `« ${noyau} » est ${categorie(g, n)}. « ${forme(a, cg, cn)} » serait ${categorie(cg, cn)}.`,
      ] as const,
  );

function attributDraft(rng: Rng, level: Level): QuestionDraft {
  const regulier = () => rng.pick(Object.values(ADJ_REGULIERS));
  switch (level) {
    case 1: {
      const s = rng.pick(OBJETS);
      const a = regulier();
      const bon = forme(a, s.genre, s.nombre);
      const v = s.nombre === 'sg' ? 'est' : 'sont';
      const { answer, traps } = choice(
        rng,
        bon,
        pickN(rng, piegesAttribut(a, s.noyau, s.genre, s.nombre), 2).map(([label, why]) => ({ label, why })),
      );
      return {
        prompt: `Choisis le bon attribut : « ${s.texte} ${v} … . »`,
        answer,
        traps,
        hint: 'Regarde le sujet : masculin ou féminin ? Un seul ou plusieurs ?',
        steps: [
          `Trouve le sujet, « ${s.texte} ». Son nom noyau est « ${s.noyau} ».`,
          donner(s.noyau, s.genre, s.nombre),
          `Choisis l’adjectif du même genre et du même nombre : **${s.texte} ${v} ${bon}**.`,
        ],
      };
    }
    case 2: {
      const a = regulier();
      const sujets = pickN(rng, CATEGORIES, 3).map(([g, n]) =>
        rng.pick(OBJETS.filter((x) => x.genre === g && x.nombre === n)),
      );
      const gauche = sujets.map((s) => `${s.texte} ${s.nombre === 'sg' ? 'reste' : 'restent'}`);
      const droite = sujets.map((s) => forme(a, s.genre, s.nombre));
      return {
        prompt: `Associe chaque début (${gauche.join(', ')}) à la bonne forme de « ${a.base} ».`,
        answer: { kind: 'match', left: gauche, ...appariement(rng, droite) },
        hint: 'Pour chaque sujet, cherche son genre puis son nombre.',
        steps: [
          'Trouve le sujet de chaque début. Le verbe « rester » le relie à l’adjectif.',
          `Observe chaque nom : ${sujets.map((s) => `« ${s.noyau} », ${categorie(s.genre, s.nombre)}`).join(' ; ')}.`,
          `Associe ainsi : **${gauche.map((x, i) => `${x} ${at(droite, i)}`).join(' ; ')}**.`,
        ],
      };
    }
    case 3: {
      const s = rng.pick(OBJETS);
      const a = regulier();
      const v = rng.pick(VERBES_ATTRIBUTIFS);
      const verbe = verbeAu(v.formes, s.nombre);
      const bon = forme(a, s.genre, s.nombre);
      return {
        prompt: `Écris l’adjectif « ${a.base} » bien accordé : « ${s.texte} ${verbe} … . »`,
        answer: { kind: 'text', accepted: [bon] },
        traps: textTraps([bon], piegesAttribut(a, s.noyau, s.genre, s.nombre)),
        hint: `Le verbe « ${v.infinitif} » relie l’adjectif au sujet. Quel est le genre et le nombre du sujet ?`,
        steps: [
          `Cherche le verbe « ${v.infinitif} » : il relie l’adjectif au sujet.`,
          donner(s.noyau, s.genre, s.nombre),
          `Écris l’adjectif avec ces marques : **${s.texte} ${verbe} ${bon}**.`,
        ],
      };
    }
    case 4: {
      const x = rng.pick(ATTRIBUTS_ELOIGNES);
      const verbe = verbeAu(x.verbe.formes, x.nombre);
      const bon = forme(x.adjectif, x.genre, x.nombre);
      return {
        prompt: `Attention, piège ! Écris « ${x.adjectif.base} » bien accordé : « ${x.texte} ${verbe} … . »`,
        answer: { kind: 'text', accepted: [bon] },
        traps: textTraps([bon], piegesAttribut(x.adjectif, x.noyau, x.genre, x.nombre)),
        hint: 'Le nom juste avant le verbe n’est pas toujours le chef. Cherche le nom noyau.',
        steps: [
          `Cherche le nom principal du sujet « ${x.texte} » : c’est « ${x.noyau} ».`,
          donner(x.noyau, x.genre, x.nombre),
          `Écris l’adjectif avec ces marques : **${x.texte} ${verbe} ${bon}**.`,
        ],
      };
    }
    default: {
      const lignes = pickN(rng, ATTRIBUTS_ELOIGNES, 3);
      const reponses = lignes.map((x) => [verbeAu(x.verbe.formes, x.nombre), forme(x.adjectif, x.genre, x.nombre)]);
      return {
        prompt:
          'Lis le texte. Sur chaque ligne, écris le verbe au présent, puis l’adjectif bien accordé (deux réponses par ligne).',
        figure: document(
          'Portraits à compléter',
          lignes.map((x) => `${x.texte} … (${x.verbe.infinitif}) … (${x.adjectif.base}).`),
        ),
        answer: parLignes(lignes.map((x) => [verbesAdmis(x.verbe, x.nombre), forme(x.adjectif, x.genre, x.nombre)])),
        hint: 'Un même sujet commande deux accords : le verbe et l’attribut.',
        steps: [
          'Trouve le nom noyau de chaque sujet.',
          `Observe chaque nom : ${lignes.map((x) => `« ${x.noyau} », ${categorie(x.genre, x.nombre)}`).join(' ; ')}.`,
          'Mets le verbe au bon nombre. Puis mets l’adjectif au bon genre et au bon nombre.',
          `Écris : **${reponses.map((r) => r.map((m) => [m].flat()[0]).join(' ')).join(', ')}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 3. Participe passé avec être ─────────────────────────

/** Première bulle : où est le sujet. */
const chercherSujet = (s: SujetAccorde) => {
  if (s.noyau) return `Cherche le sujet. ${s.raison}`;
  return s.raison ? `Cherche le sujet, placé après : « ${s.texte} ».` : `Trouve le sujet : « ${s.texte} ».`;
};
const marques = (s: SujetAccorde) => `Regarde son genre et son nombre : il est ${categorie(s.genre, s.nombre)}.`;
const analyse = (s: SujetAccorde) => `${s.raison ? `${s.raison} ` : ''}Le sujet est ${categorie(s.genre, s.nombre)}.`;
const auPresent = (n: Nombre) => (n === 'sg' ? 'est' : 'sont');
const auPlusQueParfait = (n: Nombre) => (n === 'sg' ? 'était' : 'étaient');

const piegesParticipeEtre = (v: VerbeEtre, s: SujetAccorde): (readonly [string, Rich])[] => [
  ...CATEGORIES.filter(([g, n]) => g !== s.genre || n !== s.nombre).map(([genre, nombre]) => {
    const mot = accorderParticipe(v.participe, { genre, nombre });
    return [mot, `${analyse(s)} « ${mot} » serait ${categorie(genre, nombre)}.`] as const;
  }),
  [v.infinitif, 'C’est l’infinitif : après être, il faut ici le participe passé.'],
];

function qcmEtre(rng: Rng, s: SujetAccorde, v: VerbeEtre, aux: string, nbFaux: number): QuestionDraft {
  const bon = accorderParticipe(v.participe, s);
  const faux = piegesParticipeEtre(v, s);
  // Avec trois pièges, l'infinitif (ou une autre forme) complète les quatre propositions.
  const choisis = nbFaux === 2 ? pickN(rng, faux.slice(0, 3), 2) : [...pickN(rng, faux.slice(0, 3), 2), at(faux, 3)];
  const { answer, traps } = choice(
    rng,
    bon,
    choisis.map(([label, why]) => ({ label, why })),
  );
  return {
    prompt: `${nbFaux === 2 ? 'Choisis la bonne écriture' : 'Choisis parmi ces quatre écritures'} : « ${s.texte} ${aux} … ${v.fin}. » (${v.infinitif})`,
    answer,
    traps,
    hint: 'Regarde le sujet : masculin ou féminin ? Un seul ou plusieurs ?',
    steps: [chercherSujet(s), marques(s), `Choisis le participe avec ces marques : **${s.texte} ${aux} ${bon}**.`],
  };
}

function ecrireEtre(s: SujetAccorde, v: VerbeEtre, phrase: (trou: string) => string, hint: string): QuestionDraft {
  const bon = accorderParticipe(v.participe, s);
  return {
    prompt: `Écris le participe passé de « ${v.infinitif} » : « ${phrase('…')} »`,
    answer: { kind: 'text', accepted: [bon] },
    traps: textTraps([bon], piegesParticipeEtre(v, s)),
    hint,
    steps: [chercherSujet(s), marques(s), `Écris le participe avec ces marques : **${phrase(bon)}**`],
  };
}

function participeEtreDraft(rng: Rng, level: Level): QuestionDraft {
  const simple = () => rng.pick(SUJETS_PARTICIPE);
  const verbe = () => rng.pick(VERBES_ETRE_CM2);
  switch (level) {
    case 1: {
      const s = simple();
      return qcmEtre(rng, s, verbe(), auPresent(s.nombre), 2);
    }
    case 2: {
      const s = simple();
      return qcmEtre(rng, s, verbe(), auPlusQueParfait(s.nombre), 3);
    }
    case 3: {
      const s = simple();
      const v = verbe();
      const aux = rng.pick([auPresent(s.nombre), auPlusQueParfait(s.nombre)]);
      return ecrireEtre(
        s,
        v,
        (t) => `${s.texte} ${aux} ${t} ${v.fin}.`,
        'Trouve le sujet, puis ajoute les marques de son genre et de son nombre.',
      );
    }
    case 4: {
      if (rng.int(0, 1) === 0) {
        const s = rng.pick(SUJETS_APRES);
        const v = verbeEtre(rng.pick(VERBES_APRES));
        const aux = rng.pick([auPresent(s.nombre), auPlusQueParfait(s.nombre)]);
        const debut = rng.pick(['Ce matin', 'À midi', 'Hier soir']);
        return ecrireEtre(
          s,
          v,
          (t) => `${debut} ${aux} ${t} ${s.texte}.`,
          'Le sujet est caché après le participe. Cherche « qui est-ce qui ? ».',
        );
      }
      const s = rng.pick(SUJETS_PARTICIPE_PIEGES);
      const v = verbe();
      const negation = s.nombre === 'sg' ? 'n’était pas' : 'n’étaient pas';
      return ecrireEtre(
        s,
        v,
        (t) => `${s.texte} ${negation} ${t} ${v.fin}.`,
        'Cherche le nom noyau du sujet, ou les deux noms. Le mot proche du verbe peut te tromper.',
      );
    }
    default: {
      const eloignes = pickN(rng, SUJETS_PARTICIPE_PIEGES, 2);
      const apres = rng.pick(SUJETS_APRES);
      const verbes = pickN(rng, VERBES_ETRE_CM2, 2);
      const dernier = verbeEtre(rng.pick(VERBES_APRES.filter((x) => verbes.every((v) => v.infinitif !== x))));
      const lignes = [
        ...eloignes.map((s, i) => {
          const v = at(verbes, i);
          return { s, v, texte: `${s.texte} … … (${v.infinitif}) ${v.fin}.` };
        }),
        { s: apres, v: dernier, texte: `Puis … … (${dernier.infinitif}) ${apres.texte}.` },
      ];
      const reponses = lignes.map((l) => [auPlusQueParfait(l.s.nombre), accorderParticipe(l.v.participe, l.s)]);
      return {
        prompt:
          'Lis le texte. Mets chaque ligne au plus-que-parfait : écris « était » ou « étaient », puis le participe passé.',
        figure: document(
          'Récit de la classe verte',
          lignes.map((l) => l.texte),
        ),
        answer: parLignes(reponses),
        hint: 'Le sujet commande l’auxiliaire et le participe. Sur une ligne, il est placé à la fin.',
        steps: [
          'Trouve le sujet de chaque ligne. Il peut être à la fin.',
          `Observe chaque sujet : ${lignes.map((l) => `${l.s.noyau ?? `« ${l.s.texte} »`}, ${categorie(l.s.genre, l.s.nombre)}`).join(' ; ')}.`,
          'Choisis « était » ou « étaient », puis ajoute les marques au participe.',
          `Écris : **${reponses.map((r) => r.join(' ')).join(', ')}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 4. Participe passé avec avoir ─────────────────────────

const accordCod = (x: Objet) => accorderParticipe(x.participe, x);
const formesDe = (x: Objet) => CATEGORIES.map(([genre, nombre]) => accorderParticipe(x.participe, { genre, nombre }));
const avant = (x: Objet) =>
  `Le COD « ${x.nombre === 'pl' ? 'les' : 'l’'} » est placé avant : il reprend « ${x.cod} » (${categorie(x.genre, x.nombre)}).`;
const apres = (x: Objet) => `Le COD « ${x.cod} » est placé après : le participe passé reste « ${x.participe} ».`;
const pronomCod = (x: Objet) => (x.nombre === 'pl' ? 'les' : 'l’');

/** « La tarte, je l’ai [mangée]. » */
const phraseAvant = (x: Objet, a: Auteur, mot: string) => `${maj(x.cod)}, ${avecPronom(a, x)} ${mot}.`;
/** « J’ai [mangé] la tarte. » */
const phraseApres = (x: Objet, a: Auteur, mot: string) => `${maj(sansPronom(a))} ${mot} ${x.cod}.`;

interface Cas {
  readonly x: Objet;
  readonly a: Auteur;
  readonly placeAvant: boolean;
}
const attendu = (c: Cas) => (c.placeAvant ? accordCod(c.x) : c.x.participe);
const phraseCas = (c: Cas, mot: string) => (c.placeAvant ? phraseAvant(c.x, c.a, mot) : phraseApres(c.x, c.a, mot));
const raisonCas = (c: Cas) => (c.placeAvant ? avant(c.x) : apres(c.x));

/** Les deux premières bulles : trouver le COD, puis regarder ce qu’il commande. */
const etapesCas = (c: Cas): readonly [string, string] =>
  c.placeAvant
    ? [
        `Cherche le COD avant « avoir » : « ${pronomCod(c.x)} » remplace « ${c.x.cod} ».`,
        `Regarde « ${c.x.cod} » : ${categorie(c.x.genre, c.x.nombre)}. Le participe prend ces marques.`,
      ]
    : [
        `Cherche le COD, ce qu’on a « ${c.x.participe} » : « ${c.x.cod} ».`,
        'Regarde sa place : il est après le verbe. Le participe ne s’accorde pas.',
      ];

const piegesAvoir = (c: Cas): (readonly [string, Rich])[] => [
  ...formesDe(c.x).map((mot) => [mot, `${raisonCas(c)} Le sujet, lui, ne commande pas le participe.`] as const),
  [c.x.infinitif, 'C’est l’infinitif : après avoir, il faut ici le participe passé.'],
];

/** Les objets dont le participe change à l'écrit quand ils sont placés avant. */
const ACCORD_VISIBLE = OBJETS_AVOIR.filter((x) => accordCod(x) !== x.participe);

const tirerCas = (rng: Rng, x: Objet, placeAvant: boolean): Cas => ({ x, a: rng.pick(AUTEURS), placeAvant });

function ecrireAvoir(c: Cas, trou: string, hint: string): QuestionDraft {
  const bon = attendu(c);
  return {
    prompt: `Écris le participe passé de « ${c.x.infinitif} » : « ${trou} »`,
    answer: { kind: 'text', accepted: [bon] },
    traps: textTraps([bon], piegesAvoir(c)),
    hint,
    steps: [...etapesCas(c), `Écris : **${bon}**.`],
  };
}

function participeAvoirDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const c = tirerCas(rng, rng.pick(ACCORD_VISIBLE), true);
      const bon = attendu(c);
      const faux = piegesAvoir(c).filter(([t]) => t !== bon && t !== c.x.infinitif);
      const { answer, traps } = choice(
        rng,
        bon,
        [at(faux, 0), rng.pick(faux.slice(1))].map(([label, why]) => ({ label, why })),
      );
      return {
        prompt: `Le COD est placé avant. Choisis : « ${phraseCas(c, '…')} »`,
        answer,
        traps,
        hint: 'Que remplace le petit pronom avant « avoir » ? Regarde son genre et son nombre.',
        steps: [...etapesCas(c), `Choisis : **${phraseCas(c, bon)}**`],
      };
    }
    case 2: {
      const c = tirerCas(rng, rng.pick(ACCORD_VISIBLE), rng.int(0, 1) === 0);
      const bon = attendu(c);
      const faux = [...formesDe(c.x).filter((m) => m !== bon), c.x.infinitif];
      // La forme qu'on écrit en oubliant la règle est toujours proposée.
      const oubli = c.placeAvant ? c.x.participe : accordCod(c.x);
      const choisis = [
        oubli,
        ...pickN(
          rng,
          faux.filter((m) => m !== oubli),
          2,
        ),
      ];
      const { answer, traps } = choice(
        rng,
        phraseCas(c, bon),
        choisis.map((m) => ({
          label: phraseCas(c, m),
          why: m === c.x.infinitif ? 'Après avoir, il faut le participe passé, pas l’infinitif.' : raisonCas(c),
        })),
      );
      return {
        prompt: c.placeAvant
          ? `Le pronom reprend « ${c.x.cod} ». Quelle phrase est bien écrite ?`
          : `Le groupe « ${c.x.cod} » termine la phrase. Quelle phrase est bien écrite ?`,
        answer,
        traps,
        hint: 'Cherche le COD. Est-il avant ou après le verbe ?',
        steps: [...etapesCas(c), `Choisis la phrase : **${phraseCas(c, bon)}**`],
      };
    }
    case 3: {
      const c = tirerCas(rng, rng.pick(OBJETS_AVOIR), true);
      return ecrireAvoir(c, phraseCas(c, '…'), 'Remonte du pronom au nom qu’il remplace, puis accorde.');
    }
    case 4: {
      const x = rng.pick(ACCORD_VISIBLE);
      if (rng.int(0, 1) === 0) {
        const c = tirerCas(rng, x, false);
        return ecrireAvoir(c, phraseCas(c, '…'), 'Où est le COD ? Et le sujet commande-t-il avec « avoir » ?');
      }
      const c = tirerCas(rng, x, true);
      const negation = `${maj(x.cod)}, ${c.a.texte} ne ${x.nombre === 'pl' ? 'les' : 'l’'}${x.nombre === 'pl' ? ' ' : ''}${c.a.aux} pas …`;
      return ecrireAvoir(c, `${negation}.`, 'Où est le COD ? La négation ne change rien à l’accord.');
    }
    default: {
      const [x, y, z] = pickN(rng, ACCORD_VISIBLE, 3) as [Objet, Objet, Objet];
      const cas: readonly Cas[] = rng.shuffle([
        tirerCas(rng, x, true),
        tirerCas(rng, y, false),
        tirerCas(rng, z, true),
      ]);
      const partants = rng.pick(SUJETS_APRES);
      const depart = accorderParticipe('parti', partants);
      const aux = auPresent(partants.nombre);
      return {
        prompt: 'Lis le texte. Écris le participe passé du verbe entre parenthèses, sur chaque ligne.',
        figure: document('Après le goûter', [
          ...cas.map((c) => phraseCas(c, `… (${c.x.infinitif})`)),
          `Ensuite, ${partants.texte} ${aux} … (partir).`,
        ]),
        answer: parLignes([...cas.map((c) => [attendu(c)]), [depart]]),
        hint: 'Regarde d’abord l’auxiliaire : avoir ou être ? Avec avoir, cherche la place du COD.',
        steps: [
          'Regarde l’auxiliaire de chaque ligne : avoir ou être ?',
          `Avec avoir, repère le COD : ${cas.map((c) => `« ${c.x.cod} », ${c.placeAvant ? `avant, ${categorie(c.x.genre, c.x.nombre)}` : 'après, sans accord'}`).join(' ; ')}.`,
          `Observe la dernière ligne, avec être : accorde avec « ${partants.texte} ».`,
          `Écris : **${[...cas.map(attendu), depart].join(', ')}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 5. Pluriels et féminins particuliers ─────────────────────────

const consigne = (f: Forme) => (f.genreOuNombre === 'pluriel' ? 'au pluriel' : 'au féminin');
/** Devant une voyelle ou un h muet, « la » s’écrit « l’ » : « l’heureuse », jamais « la heureuse ». */
const avecPetitMot = (f: Forme, mot: string): string[] => {
  if (f.genreOuNombre === 'pluriel') return [`des ${mot}`, `les ${mot}`];
  return [`une ${mot}`, /^[aàâeéèêiîoôuûh]/.test(mot) ? `l’${mot}` : `la ${mot}`];
};
const accepte = (f: Forme) => [f.forme, ...(f.variante ? [f.variante] : [])];

const regarder = (f: Forme) => `Regarde la fin du mot « ${f.base} ». On le veut ${consigne(f)}.`;

const piegesForme = (f: Forme): (readonly [string, Rich])[] => [
  [f.faux, f.regle],
  [f.base, `Le mot doit changer : on le veut ${consigne(f)}.`],
];

function ecrireForme(f: Forme, hint: string): QuestionDraft {
  // L'élève peut recopier un petit mot : « des chevaux », « les chevaux », « une louve », « la louve ».
  const accepted = accepte(f).flatMap((x) => [x, ...avecPetitMot(f, x)]);
  return {
    prompt: `Écris ${consigne(f)} le mot « ${f.base} ».`,
    answer: { kind: 'text', accepted },
    traps: textTraps(accepted, piegesForme(f)),
    hint,
    steps: [regarder(f), `Retiens la règle. ${f.regle}`, `Écris : **${f.forme}**.`],
  };
}

function particuliersDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const f = rng.pick(PLURIELS_COURANTS);
      const { answer, traps } = choice(rng, f.forme, [
        { label: f.faux, why: f.regle },
        { label: f.base, why: 'Il manque la marque du pluriel.' },
      ]);
      return {
        prompt: `Quel est le pluriel de « ${f.base} » ?`,
        answer,
        traps,
        hint: 'Regarde la fin du mot : -al, -eau ou -eu ?',
        steps: [regarder(f), `Retiens la règle. ${f.regle}`, `Choisis : **${f.forme}**.`],
      };
    }
    case 2: {
      const f = rng.pick(FEMININS_COURANTS);
      const { answer, traps } = choice(rng, f.forme, [
        { label: f.faux, why: f.regle },
        { label: f.base, why: `« ${f.base} » est le masculin : au féminin, le mot doit changer.` },
      ]);
      return {
        prompt: `Quel est le féminin de « ${f.base} » ?`,
        answer,
        traps,
        hint: 'Dis le mot avec « une » devant, puis compare bien la fin de chaque écriture.',
        steps: [regarder(f), `Retiens la règle. ${f.regle}`, `Choisis : **${f.forme}**.`],
      };
    }
    case 3:
      return ecrireForme(
        rng.pick(rng.pick([PLURIELS_COURANTS, FEMININS_COURANTS])),
        'Dis « des… » ou « une… » devant le mot. Regarde bien sa fin.',
      );
    case 4:
      return ecrireForme(
        rng.pick(rng.pick([PLURIELS_RARES, FEMININS_RARES])),
        'Attention : ce mot est à part. La règle la plus simple ne marche pas forcément.',
      );
    default: {
      const lignes = pickN(rng, PHRASES_FORMES, 4).map((p) => ({ p, f: formeParticuliere(p.base) }));
      return {
        prompt: 'Lis le texte. Écris le mot entre parenthèses au pluriel ou au féminin, selon la phrase.',
        figure: document(
          'Journal du quartier',
          lignes.map(({ p }) => `${p.debut} (${p.base}) ${p.fin}`.replace(' .', '.')),
        ),
        answer: {
          kind: 'cloze',
          parts: [...lignes.map((_, i) => `${i === 0 ? '' : '. '}Ligne ${i + 1} : `), '.'],
          blanks: lignes.map(({ f }) => ({ mode: 'text' as const, accepted: accepte(f) })),
        },
        hint: 'Lis les petits mots autour : « les », « des », « deux » ou « la », « une ».',
        steps: [
          'Lis chaque phrase. Cherche s’il faut un pluriel ou un féminin.',
          `Regarde comment chaque mot change : ${lignes.map(({ f }) => `« ${f.base} », ${f.fin}`).join(' ; ')}.`,
          `Écris : **${lignes.map(({ f }) => f.forme).join(', ')}**.`,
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
  lesson: { memo: n.memo, source: programme(n.factId), sources: sourcesAccordsCm2(n.factId, ...n.faits) },
  generate: n.generate,
});

const faitsDe = (list: readonly { readonly fait: string }[]) => list.map((x) => x.fait);

export const FCM2_ACCORDS: readonly Skill[] = [
  skill({
    id: 'fcm2-accord-sujet-verbe',
    title: 'Sujet inversé ou éloigné : accorder le verbe',
    memo: [
      'Pour accorder le verbe, cherche son sujet avec « qui est-ce qui ? ».',
      'Un **sujet inversé** suit le verbe : « au bout du quai siffle le train ».',
      'Si le sujet est loin du verbe, trouve son **nom noyau** : « la grille des garages grince ».',
    ],
    factId: 'sujet-inverse-programme',
    faits: ['accord-verbe-gs'],
    sens: SENS_ACCORDS_CM2.sujetVerbe,
    generate: sujetVerbeDraft,
  }),
  skill({
    id: 'fcm2-accord-attribut',
    title: 'L’accord de l’attribut du sujet',
    memo: [
      'Un **verbe attributif**, comme être ou sembler, relie un adjectif au sujet.',
      'Cet adjectif est **attribut du sujet** : il prend le genre et le nombre du sujet.',
      'Observe : « la soupe semble chaude, les plats semblent chauds ».',
    ],
    factId: 'chaine-attribut',
    faits: [
      'accord-adjectif-nom',
      'attribut-exemple',
      'verbes-attributifs',
      'paraitre-rectifie',
      ...faitsDe(Object.values(ADJ_REGULIERS)),
      ...faitsDe(ATTRIBUTS_ELOIGNES.map((x) => x.adjectif)),
    ],
    sens: SENS_ACCORDS_CM2.attribut,
    generate: attributDraft,
  }),
  skill({
    id: 'fcm2-participe-etre',
    title: 'Le participe passé avec être (CM2)',
    memo: [
      'Avec l’**auxiliaire** être, le **participe passé** s’accorde avec le sujet.',
      'Au **plus-que-parfait** aussi : « les chattes étaient nées ».',
      'Cherche le sujet, même après le verbe : « cette nuit sont nés les chatons ».',
    ],
    factId: 'pp-etre-programme',
    faits: ['pp-etre-regle', 'temps-composes-programme'],
    sens: SENS_ACCORDS_CM2.etre,
    generate: participeEtreDraft,
  }),
  skill({
    id: 'fcm2-participe-avoir-cod',
    title: 'Avoir : le COD placé avant',
    memo: [
      'Avec avoir, le **participe passé** ne s’accorde jamais avec le sujet.',
      'Il s’accorde avec le **COD** placé avant : « la soupe, je l’ai bue ».',
      'Avec le COD après, pas d’accord : « j’ai bu la soupe ».',
    ],
    factId: 'pp-avoir-programme',
    faits: ['pp-avoir-regle', 'pp-etre-regle'],
    sens: SENS_ACCORDS_CM2.avoir,
    generate: participeAvoirDraft,
  }),
  skill({
    id: 'fcm2-pluriels-feminins',
    title: 'Pluriels et féminins particuliers',
    memo: [
      'Au **pluriel**, « -al » donne souvent « -aux », et « -eau » prend un x.',
      'Au **féminin** aussi, la fin change : « une lionne, une actrice ».',
      'Retiens à part les **exceptions**, comme « des choux ».',
    ],
    factId: 'pluriels-irreguliers',
    faits: [
      'variations-particulieres',
      ...FAITS_MEMO_FORMES,
      ...faitsDe([...PLURIELS_COURANTS, ...PLURIELS_RARES, ...FEMININS_COURANTS, ...FEMININS_RARES]),
    ],
    sens: SENS_ACCORDS_CM2.formes,
    generate: particuliersDraft,
  }),
];
