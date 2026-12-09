import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import { aEcrire, completer, ecritures, qcm, saisie, texte } from './grammaire-5e-outils.ts';
import { notion3e } from './grammaire-3e-outils.ts';
import { at, pickN } from './outils.ts';
import {
  ACTEURS,
  GN_RELATIVES,
  NOMS_RANG,
  OBJETS,
  PREDICATS,
  QUALITES,
  SENS_ACCORDS_3E,
  SUJETS_CHOSES,
  SUJETS_PERSONNES,
  adjectifAttendu,
  article,
  debutPhraseObjet,
  faitsAccords3e,
  participeAu,
  phraseApres,
  phraseQualite,
  phraseRelative,
  rang,
  verbeAu,
  type Acteur,
  type Fonction,
  type Genre,
  type GnRelative,
  type Nombre,
  type Objet,
  type Qualite,
  type Sujet,
} from './accords-3e.donnees.ts';

/**
 * Chapitre « Les accords » (3e). Programme de français du cycle 4 (BO n° 10 de 2026), troisième :
 * « Savoir accorder les mots dans la phrase et expliquer ses choix ».
 */

const nombreDit = (n: Nombre) => (n === 'sg' ? 'singulier' : 'pluriel');
const genreDit = (g: Genre) => (g === 'm' ? 'masculin' : 'féminin');
const autreNombre = (n: Nombre): Nombre => (n === 'sg' ? 'pl' : 'sg');
const nombreAuHasard = (rng: Rng): Nombre => rng.pick(['sg', 'pl'] as const);
const indiceNombre = (n: Nombre) => (n === 'sg' ? 0 : 1);

/** Les formes d'un mot, sans doublon. */
const distinctes = (formes: readonly string[]) => [...new Set(formes)];

/** Fautes d'accord : une forme fausse, avec la raison, classées de la plus proche de la juste à la plus éloignée. */
function fautesParRang(
  formes: readonly string[],
  bon: string,
  rangBon: number,
  pourquoi: (rangFaux: number) => string,
): (readonly [string, string])[] {
  const vus = new Set([bon]);
  const out: (readonly [string, string])[] = [];
  const ordre = [0, 1, 2, 3].sort((p, r) => Math.abs(p - rangBon) - Math.abs(r - rangBon));
  for (const r of ordre) {
    const f = at(formes, r);
    if (vus.has(f)) continue;
    vus.add(f);
    out.push([f, pourquoi(r)]);
  }
  return out;
}

const dit = (r: number) => at(NOMS_RANG, r);

// ───────────────────────── 1. Groupe nominal avec relative ─────────────────────────

const POURQUOI_VERBE = (n: Nombre) =>
  `Le verbe de la relative s’accorde avec le nom que « qui » remplace : ici, il est au ${nombreDit(n)}.`;
const POURQUOI_ADJ_NOMBRE = (n: Nombre) => `L’adjectif prend le nombre du nom : ici, le ${nombreDit(n)}.`;
const POURQUOI_ADJ_GENRE = (g: Genre) => `L’adjectif prend le genre du nom : ici, le ${genreDit(g)}.`;

/** Phrases fausses : un verbe ou un adjectif mal accordé, les erreurs simples d'abord. */
function fautesRelative(x: GnRelative, n: Nombre): (readonly [string, string])[] {
  const bon = phraseRelative(x, n);
  const bonAdj = at(x.adj, rang(x.genre, n));
  const out: { phrase: string; fautes: string[] }[] = [];
  for (const verbeJuste of [true, false]) {
    for (const r of [0, 1, 2, 3]) {
      const adj = at(x.adj, r);
      const fautes: string[] = [];
      if (!verbeJuste) fautes.push(POURQUOI_VERBE(n));
      if (adj !== bonAdj) {
        if ((r >= 2 ? 'pl' : 'sg') !== n) fautes.push(POURQUOI_ADJ_NOMBRE(n));
        if ((r % 2 === 0 ? 'm' : 'f') !== x.genre) fautes.push(POURQUOI_ADJ_GENRE(x.genre));
      }
      const phrase = phraseRelative(x, n, {
        adj,
        verbe: at(x.verbe, verbeJuste ? indiceNombre(n) : indiceNombre(autreNombre(n))),
      });
      if (phrase !== bon && fautes.length > 0) out.push({ phrase, fautes });
    }
  }
  const vus = new Set<string>();
  return out
    .sort((p, q) => p.fautes.length - q.fautes.length)
    .filter((c) => !vus.has(c.phrase) && !!vus.add(c.phrase))
    .map((c) => [c.phrase, c.fautes.join(' ')] as const);
}

const etapeNomRelative = (x: GnRelative, n: Nombre) =>
  `Cherche le nom que « qui » remplace : « ${at(x.nom, indiceNombre(n))} ».`;
const etapeAdjRelative = (x: GnRelative, n: Nombre) =>
  `Mets l’adjectif au ${genreDit(x.genre)} ${nombreDit(n)}, comme ce nom : « ${at(x.adj, rang(x.genre, n))} ».`;
const etapeVerbeRelative = (x: GnRelative, n: Nombre) =>
  `Mets le verbe au ${nombreDit(n)}, comme ce nom : « ${at(x.verbe, indiceNombre(n))} ».`;
const etapesRelative = (x: GnRelative, n: Nombre) => [
  etapeNomRelative(x, n),
  etapeAdjRelative(x, n),
  etapeVerbeRelative(x, n),
];

const trouRelative = (x: GnRelative, n: Nombre) =>
  `Voici ${n === 'pl' ? 'des' : x.genre === 'm' ? 'un' : 'une'} ${at(x.nom, indiceNombre(n))}`;

function relativeDraft(rng: Rng, level: Level): QuestionDraft {
  const n = nombreAuHasard(rng);
  const reguliers = GN_RELATIVES.filter((x) => !x.rare);
  switch (level) {
    case 1:
    case 2: {
      const x = rng.pick(reguliers);
      return qcm(rng, phraseRelative(x, n), fautesRelative(x, n).slice(0, level === 1 ? 2 : 3), {
        prompt:
          level === 1
            ? 'Choisis la phrase où tous les mots sont bien accordés.'
            : 'Choisis la seule phrase sans aucune faute d’accord.',
        hint: 'Cherche le nom que « qui » remplace : l’adjectif et le verbe suivent ce nom.',
        etapes: etapesRelative(x, n),
      });
    }
    case 3: {
      const x = rng.pick(reguliers);
      const bon = at(x.verbe, indiceNombre(n));
      return saisie(
        ecritures(bon),
        [
          [at(x.verbe, indiceNombre(autreNombre(n))), POURQUOI_VERBE(n)],
          [x.inf, 'Conjugue le verbe : écris-le au présent, à la 3e personne.'],
        ],
        {
          prompt: `Écris « ${x.inf} » au présent : « ${phraseRelative(x, n, { verbe: '…' })} »`,
          hint: 'Cherche le nom que « qui » remplace : le verbe prend son nombre.',
          etapes: [etapeNomRelative(x, n), etapeVerbeRelative(x, n)],
        },
      );
    }
    case 4: {
      const x = rng.pick(GN_RELATIVES);
      return completer(
        [aEcrire('Adjectif :', at(x.adj, rang(x.genre, n))), aEcrire('Verbe :', at(x.verbe, indiceNombre(n)))],
        {
          prompt: 'Écris l’adjectif et le verbe bien accordés.',
          figure: texte([`${trouRelative(x, n)} … (${at(x.adj, 0)}) qui … (${x.inf}) ${x.suite}.`], 'La phrase'),
          hint: 'Le nom que « qui » remplace commande l’adjectif et le verbe.',
          etapes: etapesRelative(x, n),
        },
      );
    }
    default: {
      const choisis = pickN(
        rng,
        GN_RELATIVES.filter((x) => x.rare),
        3,
      );
      const lignes = choisis.map((x, i) => ({ x, n: i === 0 ? n : nombreAuHasard(rng) }));
      return completer(
        lignes.flatMap(({ x, n: nb }, i) => [
          aEcrire(`Ligne ${i + 1}, adjectif :`, at(x.adj, rang(x.genre, nb))),
          aEcrire(`Ligne ${i + 1}, verbe :`, at(x.verbe, indiceNombre(nb))),
        ]),
        {
          prompt: 'Lis le texte. Écris l’adjectif et le verbe bien accordés, ligne par ligne.',
          figure: texte(
            lignes.map(({ x, n: nb }) => `${trouRelative(x, nb)} … (${at(x.adj, 0)}) qui … (${x.inf}) ${x.suite}.`),
          ),
          hint: 'Pour chaque ligne, cherche d’abord le nom que « qui » remplace.',
          etapes: [
            'Cherche, ligne par ligne, le nom que « qui » remplace.',
            'Regarde son genre et son nombre : l’adjectif les prend.',
            'Donne au verbe le nombre de ce même nom.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 2. Adjectif épithète, attribut, apposé ─────────────────────────

const NOM_FONCTION: Readonly<Record<Fonction, string>> = {
  épithète: 'épithète',
  attribut: 'attribut du sujet',
  apposé: 'apposé',
};
const POURQUOI_FONCTION: Readonly<Record<Fonction, string>> = {
  épithète: 'Une épithète est collée au nom, sans verbe ni virgule entre eux.',
  attribut: 'L’attribut suit le verbe « être » et dit comment est le sujet.',
  apposé: 'Un adjectif apposé est séparé du nom par une virgule.',
};

const nomDe = (x: Qualite, n: Nombre) => `${article(x.genre, n)} ${at(x.nom, indiceNombre(n))}`;

const etapesFonction = (x: Qualite, f: Fonction, n: Nombre): string[] => {
  const nom = `« ${nomDe(x, n)} »`;
  switch (f) {
    case 'épithète':
      return [
        `Cherche le nom ${nom} : l’adjectif est collé à lui.`,
        'Vérifie : il n’y a ni verbe « être » ni virgule entre eux.',
      ];
    case 'attribut':
      return [
        `Cherche le verbe : c’est « ${at(['est', 'sont'], indiceNombre(n))} ».`,
        `Repère l’adjectif après ce verbe : il dit comment ${at(['est', 'sont'], indiceNombre(n))} ${nom}.`,
      ];
    default:
      return [
        `Cherche la virgule juste après l’adjectif, avant ${nom}.`,
        'Retiens : un adjectif séparé du nom par une virgule est apposé.',
      ];
  }
};

const etapesAccord = (x: Qualite, n: Nombre): string[] => [
  `Cherche le nom que l’adjectif complète : « ${at(x.nom, indiceNombre(n))} ».`,
  `Regarde son genre et son nombre : ${genreDit(x.genre)} ${nombreDit(n)}.`,
  `Mets l’adjectif au même genre et nombre : « ${adjectifAttendu(x, n)} ».`,
];

const fautesAdjectif = (x: Qualite, n: Nombre) =>
  fautesParRang(
    x.adj,
    adjectifAttendu(x, n),
    rang(x.genre, n),
    (r) => `Tu as écrit le ${dit(r)} ; ici, le nom est ${genreDit(x.genre)} ${nombreDit(n)}.`,
  );

/** Phrase à compléter : l'adjectif est remplacé par « … ». */
const phraseTrou = (x: Qualite, f: Fonction, n: Nombre) => phraseQualite(x, f, n, '…').replace('….', '…');

const adjAssez = (x: Qualite) => distinctes(x.adj).length >= 3;

/** Le mot donné dans l'énoncé est le masculin singulier : on évite les cas où il est déjà la réponse. */
const accordVisible = (x: Qualite, n: Nombre) => adjectifAttendu(x, n) !== at(x.adj, 0);

function qualiteDraft(rng: Rng, level: Level): QuestionDraft {
  const n = nombreAuHasard(rng);
  const reguliers = QUALITES.filter((x) => !x.rare);
  switch (level) {
    case 1: {
      const x = rng.pick(reguliers);
      const f = rng.pick(FONCTIONS_TOUTES);
      const adj = adjectifAttendu(x, n);
      return qcm(
        rng,
        NOM_FONCTION[f],
        FONCTIONS_TOUTES.filter((g) => g !== f).map((g) => [NOM_FONCTION[g], POURQUOI_FONCTION[g]] as const),
        {
          prompt: `Choisis la fonction de l’adjectif « ${adj} » : « ${phraseQualite(x, f, n, adj)} »`,
          hint: 'Regarde où se trouve l’adjectif : collé au nom, après « être » ou après une virgule ?',
          etapes: etapesFonction(x, f, n),
        },
      );
    }
    case 2: {
      const x = rng.pick(reguliers.filter((q) => adjAssez(q) && accordVisible(q, n)));
      const f = rng.pick(['épithète', 'attribut'] as const);
      return qcm(rng, adjectifAttendu(x, n), fautesAdjectif(x, n).slice(0, 3), {
        prompt: `Choisis la bonne forme de l’adjectif « ${at(x.adj, 0)} » : « ${phraseTrou(x, f, n)} »`,
        hint: 'Cherche le nom que l’adjectif complète, puis son genre et son nombre.',
        etapes: etapesAccord(x, n),
      });
    }
    case 3: {
      const x = rng.pick(reguliers.filter((q) => accordVisible(q, n)));
      const f = rng.pick(['épithète', 'attribut'] as const);
      return saisie(ecritures(adjectifAttendu(x, n)), fautesAdjectif(x, n).slice(0, 3), {
        prompt: `Écris l’adjectif « ${at(x.adj, 0)} » à la bonne forme : « ${phraseTrou(x, f, n)} »`,
        hint: 'Le nom que l’adjectif complète en donne le genre et le nombre.',
        etapes: etapesAccord(x, n),
      });
    }
    case 4: {
      const x = rng.pick(QUALITES.filter((q) => accordVisible(q, n)));
      return saisie(ecritures(adjectifAttendu(x, n)), fautesAdjectif(x, n).slice(0, 3), {
        prompt: `Écris l’adjectif « ${at(x.adj, 0)} » à la bonne forme : « ${phraseTrou(x, 'apposé', n)} »`,
        hint: 'L’adjectif apposé s’accorde avec le nom placé après la virgule.',
        etapes: [...etapesFonction(x, 'apposé', n).slice(0, 1), ...etapesAccord(x, n).slice(1)],
      });
    }
    default: {
      const choisis = pickN(rng, QUALITES, 3);
      const fonctions = rng.shuffle(FONCTIONS_TOUTES);
      const lignes = choisis.map((x, i) => ({ x, f: at(fonctions, i), n: i === 0 ? n : nombreAuHasard(rng) }));
      return completer(
        lignes.map(({ x, n: nb }, i) => aEcrire(`Ligne ${i + 1}, « ${at(x.adj, 0)} » :`, adjectifAttendu(x, nb))),
        {
          prompt: 'Lis le texte. Écris chaque adjectif à la bonne forme.',
          figure: texte(lignes.map(({ x, f, n: nb }) => phraseTrou(x, f, nb))),
          hint: 'Pour chaque ligne, cherche le nom que l’adjectif complète.',
          etapes: [
            'Cherche, ligne par ligne, le nom que l’adjectif complète.',
            'Repère son genre et son nombre.',
            'Mets chaque adjectif à la bonne forme, collé au nom, après « être » ou après une virgule.',
          ],
        },
      );
    }
  }
}

const FONCTIONS_TOUTES: readonly Fonction[] = ['épithète', 'attribut', 'apposé'];

// ───────────────────────── 3. Participe passé avec COD pronom relatif placé avant ─────────────────────────

const detObjet = (x: Objet, n: Nombre) => (n === 'pl' ? 'les' : x.genre === 'm' ? 'le' : 'la');
const nomObjet = (x: Objet, n: Nombre) => `${detObjet(x, n)} ${at(x.nom, indiceNombre(n))}`;

const POURQUOI_PARTICIPE = (x: Objet, n: Nombre) => (r: number) =>
  r === 0 && rang(x.genre, n) !== 0
    ? 'Tu n’as pas accordé : le COD « que » est placé avant le verbe, le participe s’accorde avec lui.'
    : `Tu as écrit le ${dit(r)} ; le COD est ${genreDit(x.genre)} ${nombreDit(n)}.`;

const fautesParticipe = (x: Objet, n: Nombre) =>
  fautesParRang(x.participe, participeAu(x, x.genre, n), rang(x.genre, n), POURQUOI_PARTICIPE(x, n));

const etapesAvant = (x: Objet, n: Nombre): string[] => [
  `Cherche ce que « que » remplace : « ${nomObjet(x, n)} ». C’est le COD.`,
  'Vérifie sa place : il est avant le verbe, donc le participe s’accorde.',
  `Mets le participe au ${genreDit(x.genre)} ${nombreDit(n)}, comme « ${at(x.nom, indiceNombre(n))} ».`,
];

const etapesApres = (x: Objet, n: Nombre): string[] => [
  `Cherche le COD : « ${nomObjet(x, n)} ».`,
  'Vérifie sa place : il est après le verbe, donc le participe ne s’accorde pas.',
  'Écris le participe sans rien ajouter.',
];

const phraseAvant = (x: Objet, n: Nombre, a: Acteur) => `${debutPhraseObjet(x, n, a)} … (${x.inf}).`;

function saisieAvant(x: Objet, n: Nombre, a: Acteur): QuestionDraft {
  return saisie(ecritures(participeAu(x, x.genre, n)), fautesParticipe(x, n).slice(0, 3), {
    prompt: `Écris le participe passé du verbe « ${x.inf} » : « ${phraseAvant(x, n, a)} »`,
    hint: 'Cherche ce que « que » remplace : où est-il par rapport au verbe ?',
    etapes: etapesAvant(x, n),
  });
}

function saisieApres(x: Objet, n: Nombre, a: Acteur): QuestionDraft {
  const invariable = at(x.participe, 0);
  return saisie(
    ecritures(invariable),
    fautesParRang(
      x.participe,
      invariable,
      0,
      (r) => `Tu as écrit le ${dit(r)} ; le COD est après le verbe : le participe reste invariable.`,
    ).slice(0, 3),
    {
      prompt: `Écris le participe passé du verbe « ${x.inf} » : « ${phraseApres(x, n, a, '…')} »`,
      hint: 'Cherche le COD : est-il avant ou après le verbe ?',
      etapes: etapesApres(x, n),
    },
  );
}

function participeDraft(rng: Rng, level: Level): QuestionDraft {
  const n = nombreAuHasard(rng);
  const a = rng.pick(ACTEURS);
  const reguliers = OBJETS.filter((x) => !x.consonne);
  switch (level) {
    case 1: {
      const x = rng.pick(reguliers);
      return qcm(rng, participeAu(x, x.genre, n), fautesParticipe(x, n).slice(0, 2), {
        prompt: `Choisis le participe passé : « ${phraseAvant(x, n, a)} »`,
        hint: 'Cherche ce que « que » remplace : son genre et son nombre commandent le participe.',
        etapes: etapesAvant(x, n),
      });
    }
    case 2: {
      const x = rng.pick(OBJETS);
      return qcm(rng, participeAu(x, x.genre, n), fautesParticipe(x, n).slice(0, 3), {
        prompt: `Choisis la bonne forme du verbe « ${x.inf} » : « ${phraseAvant(x, n, a)} »`,
        hint: 'Cherche ce que « que » remplace : son genre et son nombre commandent le participe.',
        etapes: etapesAvant(x, n),
      });
    }
    case 3:
      return saisieAvant(rng.pick(reguliers), n, a);
    case 4: {
      return rng.next() < 0.5
        ? saisieAvant(rng.pick(OBJETS.filter((x) => x.consonne)), n, a)
        : saisieApres(rng.pick(OBJETS), n, a);
    }
    default: {
      const choisis = pickN(rng, OBJETS, 3);
      const lignes = rng
        .shuffle([
          { x: at(choisis, 0), apres: false },
          { x: at(choisis, 1), apres: false },
          { x: at(choisis, 2), apres: true },
        ])
        .map((l) => ({ ...l, n: nombreAuHasard(rng), a: rng.pick(ACTEURS) }));
      return completer(
        lignes.map(({ x, apres, n: nb }, i) =>
          aEcrire(`Ligne ${i + 1}, « ${x.inf} » :`, apres ? at(x.participe, 0) : participeAu(x, x.genre, nb)),
        ),
        {
          prompt: 'Lis le texte. Écris le participe passé du verbe de chaque ligne.',
          figure: texte(
            lignes.map(({ x, apres, n: nb, a }) => (apres ? phraseApres(x, nb, a, '…') : phraseAvant(x, nb, a))),
          ),
          hint: 'Pour chaque ligne, cherche le COD : est-il avant ou après le verbe ?',
          etapes: [
            'Cherche, ligne par ligne, le COD du verbe.',
            'Regarde sa place : avant le verbe, le participe s’accorde ; après, il reste invariable.',
            'Mets le participe au genre et au nombre du COD, s’il est placé avant.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 4. Sujet collectif ou distributif ─────────────────────────

const POURQUOI_SUJET = (s: Sujet, bon: Nombre, forme: string) =>
  s.type === 'complément du nom'
    ? `« ${s.autres.join(' ')} » est un complément du nom : le verbe suit « ${s.donneur} » et s’écrit « ${forme} ».`
    : `Avec « ${s.donneur.toLowerCase()} », le verbe s’écrit au ${nombreDit(bon)} : « ${forme} ».`;

const etapesSujet = (s: Sujet): string[] => {
  switch (s.type) {
    case 'distributif':
      return [
        `Cherche le sujet : « ${s.texte} ».`,
        `Repère « ${s.donneur.toLowerCase()} » : il désigne chaque personne, une par une.`,
        'Mets le verbe au singulier.',
      ];
    case 'collectif':
      return [
        `Cherche le sujet : « ${s.texte} ».`,
        'Repère « la plupart » : il veut dire « le plus grand nombre ».',
        'Mets le verbe au pluriel, comme le groupe désigné.',
      ];
    default:
      return [
        `Cherche le sujet : « ${s.texte} ».`,
        `Trouve le nom noyau : « ${s.donneur} ». L’autre nom est un complément du nom.`,
        `Mets le verbe au ${nombreDit(s.nombre)}, comme « ${s.donneur} ».`,
      ];
  }
};

type Ligne = Sujet & { inf: string; verbe: readonly [string, string]; suite: string };
const avecPredicat = (s: Sujet, p: (typeof PREDICATS)[number]): Ligne => ({ ...s, ...p });

const phraseSujet = (l: Ligne, forme?: string) => `${l.texte} ${forme ?? verbeAu(l.verbe, l.nombre)} ${l.suite}.`;

function saisieSujet(l: Ligne): QuestionDraft {
  const autre = verbeAu(l.verbe, autreNombre(l.nombre));
  return saisie(
    ecritures(verbeAu(l.verbe, l.nombre)),
    [
      [autre, POURQUOI_SUJET(l, l.nombre, verbeAu(l.verbe, l.nombre))],
      [l.inf, 'Conjugue le verbe : écris-le au présent, à la 3e personne.'],
    ],
    {
      prompt: `Écris « ${l.inf} » au présent : « ${phraseSujet(l, '…')} »`,
      hint: 'Cherche quel mot commande le verbe : le sujet entier ou son nom noyau ?',
      etapes: etapesSujet(l),
    },
  );
}

const sujetsDe = (types: readonly Sujet['type'][]) => SUJETS_PERSONNES.filter((s) => types.includes(s.type));

function sujetDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const s = rng.pick(SUJETS_CHOSES);
      const autre = at(s.autres, 0);
      const dernier = at(s.suite.split(' '), s.suite.split(' ').length - 1);
      return qcm(
        rng,
        s.donneur,
        [
          [autre, `« ${autre} » est un complément du nom : il ne commande pas le verbe.`],
          [dernier, `« ${dernier} » ne fait pas l’action : ce n’est pas le sujet.`],
        ],
        {
          prompt: `Choisis le mot qui commande l’accord du verbe : « ${phraseSujet(s)} »`,
          hint: 'Pose la question « Qui est-ce qui … ? » devant le verbe.',
          etapes: etapesSujet(s),
        },
      );
    }
    case 2: {
      const p = rng.pick(PREDICATS);
      const n = nombreAuHasard(rng);
      const personnes = SUJETS_PERSONNES;
      const bon = rng.pick(personnes.filter((s) => s.nombre === n));
      const faux = pickN(
        rng,
        personnes.filter((s) => s.nombre !== n),
        3,
      );
      return qcm(
        rng,
        bon.texte,
        faux.map((s) => [s.texte, POURQUOI_SUJET(s, s.nombre, verbeAu(p.verbe, s.nombre))] as const),
        {
          prompt: `Choisis le sujet qui convient : « … ${verbeAu(p.verbe, n)} ${p.suite}. »`,
          hint: 'Regarde le nombre du verbe : singulier ou pluriel ?',
          etapes: [
            `Regarde le verbe : « ${verbeAu(p.verbe, n)} » est au ${nombreDit(n)}.`,
            'Cherche le mot qui commande chaque sujet proposé : chacun, la plupart, ou un nom noyau.',
            `Garde le sujet qui demande le ${nombreDit(n)}.`,
          ],
        },
      );
    }
    case 3:
      return saisieSujet(avecPredicat(rng.pick(sujetsDe(['distributif', 'collectif'])), rng.pick(PREDICATS)));
    case 4:
      return saisieSujet(rng.pick(SUJETS_CHOSES));
    default: {
      const predicats = pickN(rng, PREDICATS, 2);
      const lignes = rng.shuffle([
        avecPredicat(rng.pick(sujetsDe(['distributif'])), at(predicats, 0)),
        avecPredicat(rng.pick(sujetsDe(['collectif'])), at(predicats, 1)),
        rng.pick(SUJETS_CHOSES),
      ]);
      return completer(
        lignes.map((l, i) => aEcrire(`Ligne ${i + 1}, « ${l.inf} » :`, verbeAu(l.verbe, l.nombre))),
        {
          prompt: 'Lis le texte. Écris le verbe de chaque ligne au présent.',
          figure: texte(lignes.map((l) => phraseSujet(l, '…'))),
          hint: 'Pour chaque ligne, cherche le mot qui commande le verbe.',
          etapes: [
            'Cherche, ligne par ligne, le sujet entier.',
            'Repère « chacun », « la plupart » ou le nom noyau du groupe.',
            'Mets chaque verbe en accord avec ce mot.',
          ],
        },
      );
    }
  }
}

export const F3_ACCORDS: readonly Skill[] = [
  notion3e({
    id: 'f3-groupe-nominal-relative',
    title: 'Le groupe nominal avec une relative',
    memo: [
      'Dans une **proposition relative** en « qui », le verbe s’accorde avec l’**antécédent**, le nom que « qui » remplace.',
      'Le nom, l’adjectif et le verbe se suivent : « des bateaux voyageurs qui partent ».',
    ],
    faits: faitsAccords3e('gn-relative-programme', 'gn-2020', 'relatif-sujet', 'qui-personne', 'k5-adjectif', 'k5-gs'),
    sens: SENS_ACCORDS_3E.relative,
    generate: relativeDraft,
  }),
  notion3e({
    id: 'f3-adjectif-fonctions',
    title: 'L’adjectif épithète, attribut et apposé',
    memo: [
      'Un **adjectif épithète** est collé au nom ; un **attribut du sujet** suit le verbe « être » : les deux s’accordent avec le nom.',
      'Un adjectif **apposé** est séparé du nom par une virgule et s’accorde aussi : « Épuisée, la skieuse tombe. »',
    ],
    faits: faitsAccords3e(
      'adjectif-programme',
      'apposition-2020',
      'k5-adjectif',
      'k5-attribut-def',
      'k5-etre',
      'apposition-definition',
      'apposition-virgules',
      'apposition-latin',
    ),
    sens: SENS_ACCORDS_3E.adjectif,
    generate: qualiteDraft,
  }),
  notion3e({
    id: 'f3-participe-cod-relatif',
    title: 'Le participe passé avec un COD pronom relatif placé avant',
    memo: [
      'Avec l’auxiliaire avoir, le **participe passé** s’accorde avec le **COD** quand il est placé avant le verbe.',
      'Avec « que », le COD est l’antécédent : « les billes que j’ai gagnées ». Placé après, le participe reste **invariable**.',
    ],
    faits: faitsAccords3e('pp-relatif-programme', 'pp-2020', 'k5-pp-avoir', 'k5-pp-apres', 'k5-pp-place'),
    sens: SENS_ACCORDS_3E.participe,
    generate: participeDraft,
  }),
  notion3e({
    id: 'f3-sujet-collectif-distributif',
    title: 'Le sujet collectif ou distributif',
    memo: [
      '« Chacun » est **distributif** : il prend le verbe au singulier, même avec un pluriel après : « Chacun de nous chante. »',
      '« La plupart » est **collectif** : le verbe suit le pluriel du complément. Dans un groupe avec un **complément du nom**, le verbe suit le **nom noyau**.',
    ],
    faits: faitsAccords3e(
      'sujet-collectif-programme',
      'verbe-2020',
      'plupart-accord',
      'plupart-sens',
      'chacun-definition',
      'chacun-exemple',
      'plupart-formation',
      'chacun-histoire',
    ),
    sens: SENS_ACCORDS_3E.sujet,
    generate: sujetDraft,
  }),
];
