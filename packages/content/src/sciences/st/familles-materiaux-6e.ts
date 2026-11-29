import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { maj } from './outils.ts';
import { notionObjets } from './objets-6e-kit.ts';
import { choisir, ecrire, relier, retenir, type Mot } from './terre-6e-kit.ts';
import { document, ecrit, type Faux } from './vivant-kit.ts';

// ——— Familles de matériaux usuels et propriétés qui servent à les trier (6e) ———

export type Famille = 'les métaux' | 'les verres' | 'les plastiques' | 'les papiers et cartons';
export const FAMILLES: readonly Famille[] = ['les métaux', 'les verres', 'les plastiques', 'les papiers et cartons'];

const REPERE: Readonly<Record<Famille, string>> = {
  'les métaux': 'Le fer, le cuivre et l’aluminium sont des métaux.',
  'les verres': 'Le verre vient d’un sable fondu avec un autre produit.',
  'les plastiques': 'Un plastique est une matière synthétique : on la fabrique par la chimie.',
  'les papiers et cartons': 'Papier et carton sont faits à base de fibres végétales.',
};

export const OBJETS: readonly { readonly nom: string; readonly famille: Famille }[] = [
  { nom: 'un clou en fer', famille: 'les métaux' },
  { nom: 'un fil de cuivre', famille: 'les métaux' },
  { nom: 'une feuille d’aluminium', famille: 'les métaux' },
  { nom: 'une chaîne en fer', famille: 'les métaux' },
  { nom: 'une casserole en cuivre', famille: 'les métaux' },
  { nom: 'une canette en aluminium', famille: 'les métaux' },
  { nom: 'un bocal en verre', famille: 'les verres' },
  { nom: 'une vitre en verre', famille: 'les verres' },
  { nom: 'une bille en verre', famille: 'les verres' },
  { nom: 'un seau en plastique', famille: 'les plastiques' },
  { nom: 'une règle en plastique', famille: 'les plastiques' },
  { nom: 'une bassine en plastique', famille: 'les plastiques' },
  { nom: 'une boîte à chaussures en carton', famille: 'les papiers et cartons' },
  { nom: 'une feuille de cahier', famille: 'les papiers et cartons' },
  { nom: 'une enveloppe en papier', famille: 'les papiers et cartons' },
];

const niveau1 = (rng: Rng): QuestionDraft => {
  // On cible les métaux : leur nom de famille n'apparaît pas dans le nom des objets.
  const bon = rng.pick(OBJETS.filter((o) => o.famille === 'les métaux'));
  const autres = rng.shuffle(FAMILLES.filter((f) => f !== 'les métaux')).slice(0, 2);
  return choisir(rng, {
    q: 'Choisis l’objet fait d’un métal.',
    bon: bon.nom,
    faux: autres.map((f): Faux => {
      const o = rng.pick(OBJETS.filter((x) => x.famille === f));
      return [o.nom, `${maj(o.nom)} fait partie d’une autre famille : ${f}.`];
    }),
    indice: 'Repère la matière nommée dans chaque objet.',
    pourquoi: ['Lis la matière de chaque objet.', `Retiens ce repère : ${REPERE['les métaux']}`],
  });
};

export const DESCRIPTIONS: readonly (readonly [string, Famille])[] = [
  ['une matière synthétique que l’on met en forme par moulage', 'les plastiques'],
  ['une matière synthétique que l’on met en forme en la chauffant et en la pressant', 'les plastiques'],
  ['une substance solide obtenue en faisant fondre un sable avec un autre produit', 'les verres'],
  ['une substance transparente et cassante, issue d’un sable fondu', 'les verres'],
  ['une feuille mince obtenue en séchant une pâte de fibres végétales', 'les papiers et cartons'],
  ['des feuilles épaisses et rigides faites à partir de fibres végétales', 'les papiers et cartons'],
  ['une matière comme le cuivre, bonne conductrice de la chaleur et de l’électricité', 'les métaux'],
  ['une matière comme le fer, qui conduit bien le courant électrique', 'les métaux'],
];

const PAIRES: readonly (readonly [string, string])[] = [
  ['le fer', 'métal gris qu’un aimant attire'],
  ['le cuivre', 'métal de couleur rouge-brun'],
  ['l’aluminium', 'métal blanc très léger'],
  ['le verre', 'matière issue d’un sable fondu'],
  ['le plastique', 'matière synthétique mise en forme par moulage'],
  ['le carton', 'feuilles épaisses et rigides de fibres'],
];

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 2) === 0)
    return relier(
      rng,
      PAIRES,
      3,
      'Associe chaque matériau à sa description',
      'Commence par le matériau le mieux connu.',
    );
  const [texte, famille] = rng.pick(DESCRIPTIONS);
  return choisir(rng, {
    q: `Voici une description : ${texte}. Quelle famille de matériaux est décrite ?`,
    bon: famille,
    faux: FAMILLES.filter((f) => f !== famille).map((f): Faux => [f, REPERE[f]]),
    indice: 'Cherche d’où vient la matière et comment elle se comporte.',
    pourquoi: ['Repère l’origine ou la propriété citée.', `Retiens ce repère : ${REPERE[famille]}`],
  });
};

const METAUX = ['métaux', 'métal', 'métalliques', 'famille des métaux'];
const VERRES = ['verres', 'verre', 'famille des verres'];
const PLASTIQUES = ['plastiques', 'plastique', 'matières plastiques', 'matière plastique', 'famille des plastiques'];
const ARTICLES = ['les', 'des', 'un', 'le', 'la', 'l’'];

/** Le fait qui justifie chaque réponse écrite (deuxième bulle de la correction), classé par réponse montrée. */
const RAISON: Readonly<Record<string, string>> = {
  verres: REPERE['les verres'],
  plastiques: REPERE['les plastiques'],
  métaux: REPERE['les métaux'],
  aimant: 'Un aimant attire le fer.',
  conducteur: 'Un conducteur laisse passer la chaleur ou le courant.',
  isolant: 'Un isolant s’oppose au passage de la chaleur ou du courant.',
  carton: 'Le carton ressemble au papier, en feuilles épaisses et rigides.',
  cuivre: 'Le cuivre est un métal rouge-brun.',
  aluminium: 'Le symbole Al désigne l’aluminium.',
  fer: 'Le symbole Fe désigne le fer.',
  isolante: 'Une partie isolante ne laisse pas passer le courant.',
};

const mot = (q: string, mots: readonly string[], faux: readonly Faux[], indice: string, piste: string): Mot => ({
  q,
  mots,
  articles: ARTICLES,
  faux,
  indice,
  pourquoi: [piste, `Retiens ce repère : ${RAISON[mots[0] ?? ''] ?? ''}`],
});

const famillesDe = (liste: string, mots: readonly string[], faux: readonly Faux[]) =>
  mot(
    `${liste} : écris le nom de la famille de matériaux qui les réunit.`,
    mots,
    faux,
    'Pense à ce que ces matières ont en commun.',
    'Cherche le point commun de ces matières.',
  );

const AUTRE_METAL: readonly Faux[] = [
  ['plastiques', 'Les plastiques sont des matières synthétiques mises en forme.'],
  ['verres', 'Le verre vient d’un sable fondu.'],
];

const MOTS: readonly Mot[] = [
  mot(
    'Une bille et une vitre sont issues d’un sable fondu. Écris le nom de leur famille de matériaux.',
    VERRES,
    [['plastiques', 'Les plastiques sont des matières synthétiques mises en forme.']],
    'Pense à la matière d’une fenêtre.',
    'Repère l’origine de la matière.',
  ),
  mot(
    'Un seau est fait d’une matière synthétique moulée. Écris le nom de sa famille de matériaux.',
    PLASTIQUES,
    [['verres', 'Le verre vient d’un sable fondu.']],
    'Pense aux matières fabriquées, souvent mises en forme à chaud.',
    'Repère le mot « synthétique ».',
  ),
  famillesDe('Le fer, le cuivre et l’aluminium', METAUX, AUTRE_METAL),
  famillesDe('Le fer et l’aluminium', METAUX, AUTRE_METAL),
  famillesDe('L’aluminium et le cuivre', METAUX, AUTRE_METAL),
  mot(
    'Écris le nom de l’objet qui sert à repérer le fer dans un tri, en l’attirant.',
    ['aimant', 'aimants', 'électroaimant', 'électro-aimant'],
    [
      ['pile', 'Une pile fournit du courant : elle ne sert pas à attirer le fer ici.'],
      ['balance', 'Une balance mesure une masse.'],
    ],
    'Pense à ce qui colle sur la porte d’un réfrigérateur.',
    'Cherche ce qui attire le fer sans le toucher.',
  ),
  mot(
    'Un matériau laisse passer facilement la chaleur. Complète : c’est un bon … de la chaleur.',
    ['conducteur', 'bon conducteur'],
    [['isolant', 'Un isolant s’oppose au passage de la chaleur.']],
    'Ce mot désigne ce qui transporte la chaleur ou le courant.',
    'Pense au mot déjà utilisé pour le courant électrique.',
  ),
  mot(
    'Un matériau s’oppose au passage de la chaleur. Écris comment on le nomme, avec un seul mot.',
    ['isolant', 'isolant thermique', 'calorifuge'],
    [['conducteur', 'Un conducteur laisse au contraire passer la chaleur.']],
    'Pense à ce qui garde un plat chaud plus longtemps.',
    'Pense au contraire d’un conducteur.',
  ),
  mot(
    'Une matière en feuilles épaisses et rigides, de même nature que le papier. Écris son nom.',
    ['carton', 'cartons'],
    [['plastique', 'Un plastique est une matière synthétique, pas une feuille de fibres.']],
    'On en fait souvent des boîtes d’emballage.',
    'Cherche la matière des boîtes d’emballage solides.',
  ),
];

const niveau3 = (rng: Rng): QuestionDraft => ecrire(rng.pick(MOTS));

const PIEGES: readonly Mot[] = [
  mot(
    'Un métal rouge-brun conduit bien le courant. Écris son nom.',
    ['cuivre'],
    [
      ['fer', 'Le fer est d’un blanc grisâtre.'],
      ['aluminium', 'L’aluminium est blanc et très léger.'],
    ],
    'Sa couleur est le meilleur indice.',
    'Pense aux fils à l’intérieur des câbles.',
  ),
  mot(
    'Un métal blanc est très léger ; son symbole est Al. Écris son nom.',
    ['aluminium'],
    [
      ['cuivre', 'Le cuivre est rouge-brun.'],
      ['fer', 'Le fer est un métal d’un blanc grisâtre, de symbole Fe.'],
    ],
    'Le symbole reprend les premières lettres du nom.',
    'Observe le symbole donné.',
  ),
  mot(
    'Un métal d’un blanc grisâtre, attiré par un aimant, a pour symbole Fe. Écris son nom.',
    ['fer'],
    [
      ['cuivre', 'Le cuivre est rouge-brun.'],
      ['verre', 'Le verre n’est pas un métal.'],
    ],
    'Son nom tient en trois lettres.',
    'Pense au métal qu’un aimant attire.',
  ),
  mot(
    'Une bouteille est transparente, cassante et faite à partir d’un sable fondu. Écris la famille de son matériau.',
    VERRES,
    [['plastiques', 'Un plastique est synthétique : la matière décrite vient d’un sable fondu.']],
    'La transparence ne suffit pas : regarde l’origine.',
    'Repère d’où vient la matière.',
  ),
  mot(
    'Une bouteille transparente est faite d’une matière synthétique moulée. Écris la famille de son matériau.',
    PLASTIQUES,
    [['verres', 'Le verre vient d’un sable fondu : ici la matière est synthétique.']],
    'La transparence ne suffit pas : regarde comment la matière est obtenue.',
    'Repère le mot qui décrit la matière.',
  ),
  mot(
    'La gaine qui entoure un fil de cuivre bloque le courant. Écris l’adjectif qui décrit cette gaine.',
    ['isolante', 'isolant', 'non conductrice', 'non-conductrice'],
    [['conductrice', 'Une partie conductrice laisse passer le courant.']],
    'Pense à ce qui protège tes doigts.',
    'Cherche si le courant traverse la gaine.',
  ),
];

const niveau4 = (rng: Rng): QuestionDraft =>
  rng.int(0, 2) === 0
    ? relier(rng, PAIRES, 5, 'Associe chaque matériau à sa description', 'Place d’abord les métaux avec soin.')
    : ecrire(rng.pick(PIEGES));

export type Critere = 'aimant' | 'transparent' | 'choc' | 'chaleur';
export type Profil = Readonly<Record<Critere, boolean>>;

/** Échantillons inventés (résultats d'essais) : tous différents les uns des autres. */
export const PROFILS: readonly Profil[] = [
  { aimant: true, transparent: false, choc: true, chaleur: true },
  { aimant: false, transparent: false, choc: true, chaleur: true },
  { aimant: false, transparent: true, choc: false, chaleur: false },
  { aimant: false, transparent: true, choc: true, chaleur: false },
  { aimant: false, transparent: false, choc: true, chaleur: false },
];

const RESULTAT: Readonly<Record<Critere, readonly [string, string]>> = {
  aimant: ['attiré par l’aimant', 'non attiré par l’aimant'],
  transparent: ['on voit à travers', 'on ne voit pas à travers'],
  choc: ['résiste au choc', 'se casse au choc'],
  chaleur: ['la chaleur passe vite', 'la chaleur passe lentement'],
};

export const EXIGENCE: Readonly<Record<Critere, readonly [string, string]>> = {
  aimant: ['être attiré par un aimant', 'ne pas être attiré par un aimant'],
  transparent: ['laisser voir à travers', 'cacher ce qu’il y a derrière'],
  choc: ['résister au choc', 'se casser au choc'],
  chaleur: ['laisser passer vite la chaleur', 'laisser passer lentement la chaleur'],
};

const CRITERES: readonly Critere[] = ['aimant', 'transparent', 'choc', 'chaleur'];
const LETTRES = ['A', 'B', 'C', 'D'] as const;
const texte = (table: typeof RESULTAT, c: Critere, v: boolean) => table[c][v ? 0 : 1];

interface Tri {
  readonly lot: readonly Profil[];
  readonly cible: Profil;
  readonly criteres: readonly [Critere, Critere];
}

/** Tous les tris à quatre échantillons où les deux conditions, ensemble seulement, désignent un échantillon. */
export const TRIS: readonly Tri[] = PROFILS.flatMap((_, retire) => {
  const lot = PROFILS.filter((__, i) => i !== retire);
  return lot.flatMap((cible) =>
    CRITERES.flatMap((a, i) =>
      CRITERES.slice(i + 1).flatMap((b): Tri[] => {
        // Une demande « se casser au choc » ne serait pas réaliste.
        if ((a === 'choc' && !cible.choc) || (b === 'choc' && !cible.choc)) return [];
        const avec = (c: Critere) => lot.filter((p) => p[c] === cible[c]).length;
        const deux = lot.filter((p) => p[a] === cible[a] && p[b] === cible[b]).length;
        return deux === 1 && avec(a) > 1 && avec(b) > 1 ? [{ lot, cible, criteres: [a, b] }] : [];
      }),
    ),
  );
});

const niveau5 = (rng: Rng): QuestionDraft => {
  const tri = rng.pick(TRIS);
  const lot = rng.shuffle(tri.lot);
  const bon = LETTRES[lot.indexOf(tri.cible)] ?? 'A';
  const [a, b] = tri.criteres;
  const [ea, eb] = [texte(EXIGENCE, a, tri.cible[a]), texte(EXIGENCE, b, tri.cible[b])];
  return retenir(
    ecrit({
      prompt: `Le matériau d’un objet doit ${ea} et ${eb}. Écris la lettre de l’échantillon qui convient.`,
      figure: document(
        'Essais sur quatre échantillons (données inventées)',
        lot.map((p, i) => `${LETTRES[i]} : ${CRITERES.map((c) => texte(RESULTAT, c, p[c])).join(' ; ')}.`),
      ),
      accepte: [bon, `échantillon ${bon}`, `l’échantillon ${bon}`],
      faux: lot.flatMap((p, i): Faux[] => {
        if (p === tri.cible) return [];
        const rate = p[a] !== tri.cible[a] ? a : b;
        return [[LETTRES[i] ?? '', `Cet échantillon rate une condition : « ${texte(RESULTAT, rate, p[rate])} ».`]];
      }),
      hint: 'Vérifie les deux conditions, l’une après l’autre.',
      pourquoi: [
        `Élimine d’abord les échantillons qui ratent cette condition : « ${ea} ».`,
        `Garde ensuite celui qui remplit aussi la condition : « ${eb} ».`,
      ],
    }),
  );
};

export const famillesMateriaux = notionObjets({
  id: 't6-familles-materiaux',
  title: 'Les familles de matériaux',
  memo: [
    'Voici quatre **familles de matériaux** : les **métaux**, les verres, les **plastiques**, les papiers et cartons.',
    'Pour les trier, teste leurs propriétés : un **aimant**, par exemple, attire le fer.',
    'Un métal conduit généralement bien la chaleur et l’électricité.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Tester les propriétés des matériaux permet de les comparer et de les trier.',
      source: 'cycle3-2020',
      citation: 'comparer et trier différents matériaux sur la base de leurs propriétés physiques',
    },
    {
      type: 'savais-tu',
      text: 'Le verre s’obtient en faisant fondre un sable avec un autre produit.',
      source: 'cnrtl-verre',
      citation: 'obtenue par la fusion d’un sable siliceux avec du carbonate de sodium ou de potassium',
    },
  ],
  faits: [
    'tri-proprietes',
    'materiaux-usuels',
    'metal-conducteur',
    'fer',
    'cuivre',
    'aluminium',
    'aimant',
    'verre',
    'plastique',
    'papier',
    'carton',
    'isolant',
    'conducteur',
  ],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
