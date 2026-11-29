import type { Sens, Skill } from '../types.ts';
import { notionGuidee, type FaitGuide, type LibreGuide, type NotionGuidee } from './avant-la-france-guide.ts';
import { PREUVES as P } from './humanite-sources.ts';
import type { Preuve } from './kit.ts';

/**
 * 6e, thème 1 « La longue histoire de l'humanité et des migrations » (lot hi-6e-01, repassé par rp-hi-6e-01) : les
 * débuts de l'humanité, la « révolution » néolithique, les premiers États et les premières écritures. Les preuves sont
 * dans `humanite-sources.ts` ; les textes à lire du niveau 5 sont écrits pour l'exercice. Chaque explication tient en
 * 3 bulles qui disent quoi faire ; la dernière donne la réponse en gras.
 */
export const SOURCE = 'cycle3-2020';

const PROG = 'Programme du cycle 3 (BOEN n° 31 du 30 juillet 2020, version 2023), histoire, classe de sixième';
const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de sixième.';

type Paires = readonly (readonly [string, string])[];
type Etapes = readonly [string, string];

const wrong = (...w: Paires) => w.map(([label, why]) => ({ label, why }));

/** Fait cité : question à choix et texte à trou. */
const fait = (preuve: Preuve, f: Omit<FaitGuide, keyof Preuve>): FaitGuide => ({ ...preuve, ...f });

/** Réponse à écrire (niveaux 4 et 5). */
const libre = (
  preuve: Preuve,
  { erreurs, ...l }: Omit<LibreGuide, keyof Preuve | 'traps'> & { readonly erreurs: Paires },
): LibreGuide => ({ ...preuve, ...l, traps: erreurs.map(([text, why]) => ({ text, why })) });

/** Repère daté d'une remise en ordre : `annees` = ancienneté en années (en 2026), vérifiée par un test. */
export interface Repere extends Preuve {
  readonly label: string;
  readonly annees: number;
}

const ordre = (reperes: readonly Repere[], reponse: string, indice: string, etapes: Etapes) => ({
  reperes: reperes.map((r) => r.label),
  reponse,
  indice,
  etapes,
});

/** Ancienneté, en 2026, d'une date « avant notre ère » (`-3300`) ou « de notre ère » (`400`). */
const depuis = (annee: number) => 2026 - annee;

// ——— Notion 1 : les débuts de l'humanité ———

export const REPERES_DEBUTS: readonly Repere[] = [
  { ...P.sahel, label: 'Sahelanthropus, au Tchad', annees: 7_000_000 },
  { ...P.outils, label: 'Outils en os, en Tanzanie', annees: 1_500_000 },
  { ...P.somme, label: 'Silex taillés, dans la Somme', annees: 650_000 },
  { ...P.sapiens, label: 'Naissance d’Homo sapiens, en Afrique', annees: 300_000 },
  { ...P.chine, label: 'Homo sapiens au nord de la Chine', annees: 45_000 },
];

const SENS_DEBUTS: Sens = {
  type: 'savais-tu',
  text: 'En Tanzanie, on a identifié des outils en os vieux de plus de 1,5 million d’années.',
  source: 'cnrs-outils-olduvai',
  citation: P.outils.quote,
};

const debuts: NotionGuidee = {
  id: 'h6-debuts-humanite',
  title: 'Les débuts de l’humanité',
  sens: SENS_DEBUTS,
  memo: [
    'La **préhistoire** précède l’écriture et les métaux ; le **climat** y varie fortement : les humains adaptent leurs modes de vie.',
    'Au Tchad, désert du Djourab : Sahelanthropus, considéré comme la plus vieille espèce de l’humanité (7 millions d’années) ; en Tanzanie, gorges d’Olduvai : des outils en os (plus de 1,5 million) ; en France, département de la Somme : des silex taillés (650 000 ans).',
    'Notre espèce, **Homo sapiens**, apparaît en Afrique il y a environ 300 000 ans ; ses **migrations** la mènent au nord de la Chine (45 000 ans) : ce sont des déplacements de personnes d’un lieu dans un autre ; cartes, **fossiles** et **sites de fouilles** renseignent les chercheurs.',
  ],
  faits: [
    fait(P.sapiens, {
      q: 'Sur quel continent notre espèce, Homo sapiens, est-elle apparue ?',
      a: 'en Afrique',
      wrong: wrong(
        ['en Europe', 'Les silex de la Somme sont très anciens, mais notre espèce est apparue ailleurs.'],
        ['en Amérique', 'Homo sapiens n’est pas apparu en Amérique.'],
        ['en Asie', 'En Chine, les traces d’Homo sapiens sont bien plus récentes.'],
      ),
      gap: ['Notre espèce, Homo sapiens, est apparue en ', ' il y a environ 300 000 ans.', ['Afrique']],
      indice: 'Pense au continent d’où partent les premières migrations de notre espèce.',
      etapes: [
        'Repère les mots « notre espèce » dans la question.',
        'Cherche son continent de naissance, avant ses voyages.',
      ],
    }),
    fait(P.sapiens, {
      q: 'Il y a environ combien de temps Homo sapiens est-il apparu ?',
      a: 'environ 300 000 ans',
      wrong: wrong(
        ['environ 3 000 ans', 'Il y a 3 000 ans, on écrivait déjà : notre espèce est bien plus ancienne.'],
        ['environ 7 millions d’années', 'C’est l’âge de Sahelanthropus, découvert au Tchad.'],
        ['environ 45 000 ans', 'C’est la date des traces trouvées au nord de la Chine.'],
      ),
      gap: [
        'Homo sapiens apparaît en Afrique il y a environ ',
        ' ans.',
        ['300 000', '300000', '300.000', 'trois cent mille', 'trois-cent-mille'],
      ],
      indice: 'Cherche un nombre bien plus petit que celui de Sahelanthropus, mais très grand.',
      etapes: [
        'Distingue Homo sapiens de Sahelanthropus, bien plus ancien.',
        'Écarte aussi les traces récentes de Chine.',
      ],
    }),
    fait(P.oscillations, {
      q: 'Au temps des premiers humains, qu’est-ce qui a connu de fortes oscillations, de grandes variations ?',
      a: 'le climat',
      wrong: wrong(
        ['l’écriture', 'L’écriture apparaît bien plus tard.'],
        ['le nombre de villes', 'Aux débuts de l’humanité, il n’y a pas de villes.'],
        ['les frontières des États', 'Les premiers États apparaissent bien plus tard.'],
      ),
      gap: [
        'Quand le temps habituel varie beaucoup, on parle d’oscillations ',
        '.',
        ['climatiques', 'climatique', 'du climat'],
      ],
      indice: 'Pense au froid, à la chaleur et aux pluies.',
      etapes: [
        'Repère le mot « oscillations » : ce sont de grandes variations.',
        'Cherche ce qui peut devenir plus froid ou plus chaud.',
      ],
    }),
    fait(P.oscillations, {
      q: 'Que font les groupes humains quand leur environnement se transforme ?',
      a: 'ils adaptent leurs modes de vie',
      wrong: wrong(
        ['ils inventent aussitôt l’écriture', 'L’écriture n’est pas une réponse au climat.'],
        ['ils ne changent rien', 'Au contraire, ces transformations les amènent à changer.'],
        ['ils deviennent tous agriculteurs d’un coup', 'L’agriculture arrive plus tard, et pas partout en même temps.'],
      ),
      gap: [
        'Quand l’environnement change, les groupes humains doivent ',
        ' leurs modes de vie.',
        ['adapter', 'changer', 'modifier', 'transformer', 'ajuster'],
      ],
      indice: 'Pense à ce que tu fais quand le temps change.',
      etapes: ['Imagine un paysage qui devient plus sec.', 'Demande-toi comment un groupe peut continuer à y vivre.'],
    }),
    fait(P.tchad, {
      q: 'Dans quel pays a-t-on découvert Sahelanthropus ?',
      a: 'au Tchad',
      wrong: wrong(
        ['en France', 'En France, la Somme a livré des silex taillés, bien plus récents.'],
        ['en Chine', 'Au nord de la Chine, on trouve des traces d’Homo sapiens.'],
        ['en Tanzanie', 'En Tanzanie, on a identifié des outils en os.'],
      ),
      gap: ['Sahelanthropus a été découvert dans le désert du Djourab, au ', '.', ['Tchad']],
      indice: 'C’est un pays d’Afrique où se trouve le désert du Djourab.',
      etapes: [
        'Souviens-toi : Sahelanthropus est un très ancien représentant de l’humanité.',
        'Cherche le pays du désert du Djourab.',
      ],
    }),
    fait(P.migration, {
      q: 'Qu’est-ce qu’une migration ?',
      a: 'un déplacement de personnes d’un lieu dans un autre',
      wrong: wrong(
        ['une installation fixe des habitants', 'C’est l’inverse : les habitants restent sur place.'],
        ['un changement de climat', 'Le climat change le milieu, mais la migration concerne des personnes.'],
        ['une fouille dans le sol', 'La fouille sert à retrouver des traces du passé.'],
      ),
      gap: ['Quand des personnes passent d’un lieu dans un autre, on parle d’une ', '.', ['migration']],
      indice: 'Pense à des personnes qui partent.',
      etapes: ['Cherche l’idée de mouvement.', 'Demande-toi qui bouge : des personnes, d’un lieu à un autre.'],
    }),
    fait(P.prehistoire, {
      q: 'Quelle invention met fin à la préhistoire ?',
      a: 'l’écriture',
      wrong: wrong(
        ['le feu', 'Le repère de fin de la préhistoire n’est pas le feu.'],
        ['la photographie', 'La photographie est bien plus tardive.'],
        ['les outils en pierre', 'Les outils en pierre sont des traces de la préhistoire elle-même.'],
      ),
      gap: [
        'La préhistoire est la période d’avant l’emploi des métaux et l’apparition de l’',
        '.',
        ['écriture', 'ecriture'],
      ],
      indice: 'Pense à ce qui permet de laisser des textes.',
      etapes: [
        'Rappelle-toi : la préhistoire se situe avant une grande invention.',
        'Cherche celle qui permet de noter des mots.',
      ],
    }),
    fait(P.migrations, {
      q: 'Avec quoi peut-on suivre les premières grandes migrations de l’humanité ?',
      a: 'des cartes et des sites de fouilles',
      wrong: wrong(
        ['des journaux de l’époque', 'Aucun journal n’existe : l’écriture n’est pas encore inventée.'],
        ['des photographies anciennes', 'La photographie est une invention bien plus tardive.'],
        ['des lettres des migrants', 'Ces groupes ne connaissaient pas l’écriture.'],
      ),
      gap: ['On suit les premières migrations avec des cartes et des sites de ', '.', ['fouilles', 'fouille']],
      indice: 'Pense au travail des chercheurs sur le terrain.',
      etapes: ['Rappelle-toi qu’il n’y a pas encore de textes.', 'Cherche ce qui montre des lieux et des traces.'],
    }),
  ],
  paires3: [
    ['Tchad', 'Sahelanthropus'],
    ['Tanzanie', 'outils en os'],
    ['Somme', 'silex taillés'],
  ],
  paires5: [
    ['Tchad', 'Sahelanthropus'],
    ['Tanzanie', 'outils en os'],
    ['Somme', 'silex taillés'],
    ['Nord de la Chine', 'Homo sapiens il y a 45 000 ans'],
    ['Afrique', 'naissance d’Homo sapiens'],
  ],
  ordre: ordre(
    REPERES_DEBUTS,
    'Sahelanthropus → outils en os → silex taillés → naissance d’Homo sapiens → Homo sapiens en Chine',
    'Plus le nombre d’années est grand, plus le repère est ancien.',
    [
      'Compare : Sahelanthropus, 7 millions d’années ; outils en os, 1,5 million ; silex, 650 000.',
      'Place ensuite Homo sapiens, 300 000 ans, puis la Chine, 45 000 ans.',
    ],
  ),
  libres: [
    libre(P.sapiens, {
      q: 'Comment s’appelle notre espèce ? Écris son nom latin.',
      accepted: ['Homo sapiens', 'l’Homo sapiens', 'un Homo sapiens'],
      erreurs: [
        ['Sahelanthropus', 'Sahelanthropus est un représentant de l’humanité bien plus ancien.'],
        ['Homo', 'Il manque le second mot du nom.'],
      ],
      indice: 'Le nom a deux mots.',
      etapes: ['Souviens-toi de l’espèce apparue il y a environ 300 000 ans.', 'Écris les deux mots de son nom.'],
    }),
    libre(P.prehistoire, {
      q: 'Comment appelle-t-on la très longue période d’avant l’écriture ?',
      accepted: ['préhistoire', 'prehistoire', 'la préhistoire', 'la prehistoire'],
      erreurs: [
        ['Antiquité', 'L’Antiquité commence après cette période.'],
        ['néolithique', 'Le néolithique n’est qu’une partie de cette période.'],
      ],
      indice: 'Pense au temps où personne n’écrit encore.',
      etapes: ['Cherche le nom de toute la période, pas d’une partie.', 'Pense au temps qui précède les textes.'],
    }),
    libre(P.migration, {
      q: 'Un groupe quitte un lieu pour un autre. Comment appelle-t-on ce déplacement ?',
      accepted: ['migration', 'une migration', 'la migration', 'émigration', 'une émigration', 'l’émigration'],
      erreurs: [
        ['peuplement', 'Le peuplement désigne l’installation d’habitants, pas leur déplacement.'],
        ['sédentarisation', 'La sédentarisation est l’installation durable : c’est l’inverse.'],
      ],
      indice: 'Pense à des personnes qui partent vivre ailleurs.',
      etapes: ['Repère l’idée de départ vers un autre lieu.', 'Cherche le nom de ce mouvement de personnes.'],
    }),
    libre(P.tchad, {
      q: 'Dans quel pays d’Afrique Sahelanthropus a-t-il été découvert ?',
      accepted: ['Tchad', 'le Tchad', 'au Tchad'],
      erreurs: [
        ['Tanzanie', 'En Tanzanie, on a identifié des outils en os.'],
        ['Maroc', 'Sahelanthropus vient du désert du Djourab, dans un autre pays.'],
      ],
      indice: 'Pense au désert du Djourab.',
      etapes: ['Souviens-toi de la plus ancienne trace du chapitre.', 'Retrouve le pays de son désert.'],
    }),
    libre(P.outils, {
      q: 'Dans quel pays se trouvent les gorges d’Olduvai, riches en très anciens outils en os ?',
      accepted: ['Tanzanie', 'la Tanzanie', 'en Tanzanie'],
      erreurs: [
        ['Tchad', 'Au Tchad, on a découvert Sahelanthropus.'],
        ['Chine', 'Au nord de la Chine, on trouve des traces d’Homo sapiens.'],
      ],
      indice: 'C’est un pays d’Afrique, différent de celui de Sahelanthropus.',
      etapes: ['Rappelle-toi où l’on a trouvé des outils en os.', 'Distingue ce pays de celui de Sahelanthropus.'],
    }),
    libre(P.moulin, {
      q: 'Dans quel département français a-t-on trouvé des silex taillés d’environ 650 000 ans ?',
      accepted: ['Somme', 'la Somme', 'dans la Somme'],
      erreurs: [
        ['Dordogne', 'Le site de Moulin Quignon est dans le nord de la France.'],
        ['Tanzanie', 'La Tanzanie est un pays d’Afrique, pas un département français.'],
      ],
      indice: 'Ce département du nord porte le nom d’un fleuve.',
      etapes: ['Pense aux silex taillés trouvés en France.', 'Retrouve le département cité avec eux.'],
    }),
  ],
  docs: [
    {
      title: 'Le carnet d’une équipe de fouilles',
      lines: [
        'Au Tchad : des restes de Sahelanthropus, environ 7 millions d’années.',
        'En Tanzanie : des outils en os de plus de 1,5 million d’années.',
        'Au nord de la Chine : des traces d’Homo sapiens d’environ 45 000 ans.',
        'Rappel : Homo sapiens est apparu en Afrique il y a environ 300 000 ans.',
      ],
      qs: [
        libre(P.chine, {
          q: 'Compare les lignes 3 et 4. De quel continent est partie la migration vers la Chine ?',
          accepted: ['Afrique', 'l’Afrique', 'd’Afrique', 'de l’Afrique'],
          erreurs: [
            ['Asie', 'La Chine est en Asie : c’est l’arrivée, pas le départ.'],
            ['Europe', 'Le carnet ne parle pas d’Europe.'],
          ],
          indice: 'Cherche où l’espèce est née.',
          etapes: ['Lis la ligne 4 : elle dit où Homo sapiens est apparu.', 'Compare avec le lieu de la ligne 3.'],
        }),
        libre(P.sahel, {
          q: 'Dans quel pays a-t-on trouvé la trace la plus ancienne du carnet ?',
          accepted: ['Tchad', 'le Tchad', 'au Tchad'],
          erreurs: [
            ['Tanzanie', '1,5 million d’années, c’est moins que 7 millions.'],
            ['Chine', '45 000 ans : c’est la trace la plus récente.'],
          ],
          indice: 'Le plus grand nombre d’années désigne le plus ancien.',
          etapes: ['Compare les nombres d’années des quatre lignes.', 'Repère le plus grand, puis lis son pays.'],
        }),
        libre(P.chine, {
          q: 'Dans quel pays a-t-on trouvé la trace la plus récente du carnet ?',
          accepted: ['Chine', 'la Chine', 'en Chine', 'au nord de la Chine', 'nord de la Chine', 'le nord de la Chine'],
          erreurs: [
            ['Tchad', 'La trace du Tchad est la plus ancienne.'],
            ['Tanzanie', '1,5 million d’années, c’est bien plus que 45 000 ans.'],
          ],
          indice: 'Le plus petit nombre d’années désigne le plus récent.',
          etapes: ['Compare les nombres d’années des quatre lignes.', 'Repère le plus petit, puis lis son lieu.'],
        }),
        libre(P.migration, {
          q: 'Homo sapiens passe d’Afrique en Chine. Comment appelle-t-on ce déplacement ?',
          accepted: ['migration', 'une migration', 'la migration', 'émigration', 'une émigration', 'l’émigration'],
          erreurs: [
            ['fouille', 'La fouille est le travail des chercheurs dans le sol.'],
            ['sédentarisation', 'La sédentarisation est le contraire d’un déplacement.'],
          ],
          indice: 'Le mot désigne un déplacement de personnes.',
          etapes: ['Compare le lieu de départ et le lieu d’arrivée.', 'Cherche le nom de ce long voyage de personnes.'],
        }),
      ],
    },
    {
      title: 'Un paysage qui change',
      lines: [
        'Il y a environ 200 000 ans, au centre de l’Afrique du Sud, il pleuvait régulièrement toute l’année.',
        'Aujourd’hui, cette région est dominée par des prairies arides.',
        'Les chercheurs pensent que les premiers Homo sapiens adaptaient leurs pratiques à ce milieu changeant.',
      ],
      qs: [
        libre(P.prairies, {
          q: 'Quel adjectif de la ligne 2 montre que la région est très sèche ?',
          accepted: ['arides', 'aride'],
          erreurs: [
            ['prairies', '« Prairies » est un nom, pas l’adjectif cherché.'],
            ['dominée', '« Dominée » ne dit rien de la sécheresse.'],
          ],
          indice: 'Cherche le mot qui décrit les prairies.',
          etapes: ['Lis la ligne 2.', 'Repère le mot qui décrit les prairies.'],
        }),
        libre(P.paysages, {
          q: 'D’après la ligne 3, que faisaient les humains de leurs pratiques ? Écris le verbe.',
          accepted: [
            'adaptaient',
            'ils adaptaient',
            'adapter',
            'adaptaient leurs pratiques',
            'ils adaptaient leurs pratiques',
          ],
          erreurs: [
            ['changeant', '« Changeant » décrit le milieu, pas l’action des humains.'],
            ['pleuvait', 'La pluie n’est pas une action des humains.'],
          ],
          indice: 'Cherche ce que les humains font, à la ligne 3.',
          etapes: ['Lis la ligne 3.', 'Repère l’action faite par les premiers Homo sapiens.'],
        }),
        libre(P.pluies, {
          q: 'Les pluies ont changé. Quel mot désigne le temps habituel d’une région ?',
          accepted: ['climat', 'le climat'],
          erreurs: [
            ['paysage', 'Le paysage est ce que l’on voit, pas le temps qu’il fait.'],
            ['saison', 'Une saison n’est qu’une partie de l’année.'],
          ],
          indice: 'Pense aux pluies et à la sécheresse sur de longues durées.',
          etapes: ['Compare les pluies d’autrefois avec la sécheresse d’aujourd’hui.', 'Nomme ce qui a changé.'],
        }),
      ],
    },
  ],
};

// ——— Notion 2 : la « révolution » néolithique ———

export const REPERES_NEOLITHIQUE: readonly Repere[] = [
  { ...P.sapiens, label: 'Naissance d’Homo sapiens, en Afrique', annees: 300_000 },
  { ...P.chevres, label: 'Chèvres domestiquées au Proche-Orient', annees: 10_500 },
  { ...P.paysans, label: 'Premiers paysans sur le territoire français', annees: 7_500 },
  { ...P.invention, label: 'Invention de l’écriture en Mésopotamie', annees: depuis(-3300) },
];

const SENS_NEOLITHIQUE: Sens = {
  type: 'usage',
  text: 'Pour réfléchir à la façon dont les femmes et les hommes agissent sur leur environnement.',
  source: 'cycle3-2020',
  citation: P.environnement.quote,
};

const neolithique: NotionGuidee = {
  id: 'h6-revolution-neolithique',
  title: 'La « révolution » néolithique',
  sens: SENS_NEOLITHIQUE,
  memo: [
    'Au **néolithique**, époque de la pierre polie : la vie **nomade**, sans demeure fixe, recule ; la **sédentarisation** rend peu à peu des groupes sédentaires, fixés au même endroit.',
    'Cultiver la terre (**agriculture**), élever des animaux domestiques (**élevage**) et les apprivoiser (**domestication**) : par ces actions, les humains agissent sur leur environnement ; cette « révolution » ne se produit pas au même moment partout.',
    'Au Proche et au Moyen-Orient : des chèvres domestiquées depuis 10 500 ans, avec plusieurs foyers dans le **Croissant fertile** ; sur le territoire français, il y a 7 500 ans : des pionniers venus de loin apportent l’agriculture et bâtissent les premiers villages.',
  ],
  faits: [
    fait(P.sedentaire, {
      q: 'Comment appelle-t-on un groupe installé de façon fixe au même endroit ?',
      a: 'un groupe sédentaire',
      wrong: wrong(
        ['un groupe nomade', 'Nomade veut dire le contraire : sans demeure fixe.'],
        ['un groupe migrant', 'Migrer, c’est se déplacer d’un lieu dans un autre.'],
        ['un groupe préhistorique', 'La préhistoire est une période : elle ne dit pas où l’on vit.'],
      ),
      gap: [
        'Un groupe attaché de manière fixe à un lieu est un groupe ',
        '.',
        ['sédentaire', 'sedentaire', 'sédentarisé', 'sedentarise'],
      ],
      indice: 'Pense à des maisons qui restent au même endroit.',
      etapes: ['Repère l’idée : rester au même endroit.', 'Écarte les mots qui parlent de déplacement.'],
    }),
    fait(P.nomade, {
      q: 'Que veut dire « nomade » ?',
      a: 'sans demeure fixe',
      wrong: wrong(
        ['installé dans un village', 'C’est le cas d’un groupe sédentaire.'],
        ['qui cultive la terre', 'Cultiver la terre, c’est faire de l’agriculture.'],
        ['qui élève des animaux', 'C’est l’élevage : il ne dit pas si l’on reste sur place.'],
      ),
      gap: ['Un groupe sans demeure fixe est un groupe ', '.', ['nomade']],
      indice: 'Pense à un groupe qui change souvent de campement.',
      etapes: ['Imagine un groupe qui change de campement.', 'Cherche ce qui dit où il habite.'],
    }),
    fait(P.elevage, {
      q: 'Qu’est-ce que l’élevage ?',
      a: 'l’art d’élever des animaux domestiques',
      wrong: wrong(
        ['la chasse d’animaux sauvages', 'Chasser, c’est capturer des animaux sauvages.'],
        ['la culture des céréales', 'C’est de l’agriculture.'],
        ['la cueillette des fruits', 'La cueillette ramasse ce qui pousse tout seul.'],
      ),
      gap: ['Des paysans s’occupent de leurs chèvres : ils pratiquent l’', '.', ['élevage', 'elevage']],
      indice: 'Cette activité concerne des animaux, pas des plantes.',
      etapes: ['Distingue les animaux des plantes.', 'Cherche l’activité qui concerne les animaux domestiques.'],
    }),
    fait(P.moments, {
      q: 'Quand l’agriculture et l’élevage commencent-ils selon les régions ?',
      a: 'à des moments différents',
      wrong: wrong(
        ['partout le même jour', 'Un tel changement ne se fait pas au même instant partout.'],
        ['seulement en Europe', 'D’autres régions sont concernées, comme le Proche-Orient et l’Afrique.'],
        ['seulement après l’écriture', 'Le néolithique est une période de la préhistoire.'],
      ),
      gap: [
        'Selon les régions, l’agriculture commence à des moments ',
        '.',
        ['différents', 'differents', 'divers', 'variés', 'varies', 'distincts'],
      ],
      indice: 'Compare les dates de deux régions.',
      etapes: ['Pense aux dates du Proche-Orient et de la France.', 'Demande-toi si elles sont les mêmes.'],
    }),
    fait(P.croissant, {
      q: 'Où des chercheurs ont-ils repéré plusieurs foyers de domestication des chèvres ?',
      a: 'dans le Croissant fertile',
      wrong: wrong(
        ['en Amérique du Sud', 'Ces foyers sont au Proche et au Moyen-Orient.'],
        ['au nord de la Chine', 'La Chine est citée pour Homo sapiens, pas pour ces chèvres.'],
        ['en Afrique du Sud', 'En Afrique du Sud, le chapitre étudie un paysage.'],
      ),
      gap: ['Des foyers de domestication des chèvres se trouvaient dans le Croissant ', '.', ['fertile']],
      indice: 'Cette région se trouve au Proche et au Moyen-Orient.',
      etapes: ['Pense aux foyers étudiés par les chercheurs.', 'Cherche le nom de leur région.'],
    }),
    fait(P.paysans, {
      q: 'Comment l’agriculture arrive-t-elle sur le territoire français ?',
      a: 'avec des pionniers venus de loin',
      wrong: wrong(
        ['avec les Romains', 'Les Romains arrivent bien plus tard, dans l’Antiquité.'],
        ['elle y naît il y a 300 000 ans', 'Cette date est celle de l’apparition d’Homo sapiens.'],
        ['grâce à des livres', 'Il y a 7 500 ans, aucun livre n’explique l’agriculture.'],
      ),
      gap: [
        'Sur le territoire français, des pionniers implantent l’agriculture et bâtissent les premiers ',
        '.',
        ['villages', 'village'],
      ],
      indice: 'Pense à des gens venus d’ailleurs, qui s’installent ensemble.',
      etapes: ['Souviens-toi des pionniers venus il y a 7 500 ans.', 'Cherche ce qu’ils apportent et construisent.'],
    }),
    fait(P.environnement, {
      q: 'Que montrent les champs et les troupeaux du néolithique ?',
      a: 'que les humains agissent sur leur environnement',
      wrong: wrong(
        ['que les humains ne touchent pas à la nature', 'Un champ transforme le milieu : les humains agissent.'],
        ['que l’écriture existe partout', 'Des champs ne prouvent pas que l’on écrit.'],
        ['qu’Homo sapiens vient d’apparaître', 'Homo sapiens existe bien avant le néolithique.'],
      ),
      gap: [
        'En coupant des arbres pour agrandir leurs champs, les humains transforment leur ',
        '.',
        ['environnement', 'milieu', 'paysage', 'territoire'],
      ],
      indice: 'Pense à tout ce qui entoure les humains.',
      etapes: ['Imagine des arbres coupés pour un champ.', 'Demande-toi ce que les humains ont transformé.'],
    }),
    fait(P.domestication, {
      q: 'Que désigne la domestication ?',
      a: 'l’apprivoisement des animaux',
      wrong: wrong(
        ['la construction de maisons', 'Construire une maison ne concerne pas les animaux.'],
        ['la chasse au gibier', 'La chasse capture des animaux sauvages sans les apprivoiser.'],
        ['la disparition d’une espèce', 'Domestiquer un animal ne le fait pas disparaître.'],
      ),
      gap: [
        'Quand les humains apprivoisent des animaux sauvages, on parle de ',
        '.',
        ['domestication', 'la domestication'],
      ],
      indice: 'Pense à un animal sauvage qui s’habitue aux humains.',
      etapes: ['Pense aux chèvres qui vivent près des maisons.', 'Cherche l’action d’apprivoiser.'],
    }),
  ],
  paires3: [
    ['sédentaire', 'installé au même endroit'],
    ['élevage', 's’occuper d’animaux'],
    ['agriculture', 'cultiver la terre'],
  ],
  paires5: [
    ['sédentaire', 'installé au même endroit'],
    ['nomade', 'sans demeure fixe'],
    ['agriculture', 'cultiver la terre'],
    ['domestication', 'apprivoisement des animaux'],
    ['néolithique', 'époque de la pierre polie'],
  ],
  ordre: ordre(
    REPERES_NEOLITHIQUE,
    'Homo sapiens → chèvres → paysans en France → écriture',
    'Cherche d’abord le repère le plus ancien.',
    [
      'Compare : Homo sapiens, 300 000 ans ; chèvres, 10 500 ; paysans, 7 500.',
      'Place l’écriture : vers 3300 avant notre ère, soit environ 5 300 ans.',
    ],
  ),
  libres: [
    libre(P.agriculture, {
      q: 'Comment appelle-t-on la culture des terres pour produire des végétaux utiles ?',
      accepted: ['agriculture', 'l’agriculture'],
      erreurs: [
        ['élevage', 'L’élevage concerne les animaux.'],
        ['cueillette', 'La cueillette ramasse sans cultiver.'],
      ],
      indice: 'Pense au travail dans les champs.',
      etapes: ['Pense au travail des champs.', 'Nomme cette activité en un mot.'],
    }),
    libre(P.elevage, {
      q: 'Un paysan s’occupe d’animaux domestiques. Comment s’appelle cette activité ?',
      accepted: ['élevage', 'elevage', 'l’élevage', 'l’elevage'],
      erreurs: [
        ['agriculture', 'On cherche le mot précis pour les animaux.'],
        ['chasse', 'La chasse capture des animaux sauvages.'],
      ],
      indice: 'Pense au travail avec un troupeau.',
      etapes: ['Repère qu’il s’agit d’animaux.', 'Cherche le nom de ce travail.'],
    }),
    libre(P.nomade, {
      q: 'Quel adjectif qualifie un groupe sans demeure fixe ?',
      accepted: ['nomade', 'nomades', 'itinérant', 'itinerant'],
      erreurs: [
        ['sédentaire', 'Sédentaire veut dire le contraire.'],
        ['paysan', 'Un paysan cultive la terre.'],
      ],
      indice: 'Pense au contraire de « sédentaire ».',
      etapes: ['Imagine un groupe qui se déplace souvent.', 'Cherche le contraire d’un groupe installé.'],
    }),
    libre(P.neolithique, {
      q: 'Comment s’appelle l’époque de la pierre polie, pendant la préhistoire ?',
      accepted: ['néolithique', 'neolithique', 'le néolithique', 'le neolithique', 'âge néolithique'],
      erreurs: [
        ['préhistoire', 'La préhistoire est plus large : cette époque n’en est qu’une partie.'],
        ['Antiquité', 'L’Antiquité vient après la préhistoire.'],
      ],
      indice: 'Pense à l’époque des premiers paysans.',
      etapes: ['Pense à la période de la « révolution » étudiée.', 'Nomme cette partie de la préhistoire.'],
    }),
    libre(P.domestication, {
      q: 'Comment appelle-t-on l’apprivoisement des animaux ?',
      accepted: ['domestication', 'la domestication'],
      erreurs: [
        ['chasse', 'La chasse capture des animaux sans les apprivoiser.'],
        ['agriculture', 'L’agriculture désigne d’abord la culture des terres.'],
      ],
      indice: 'Pense à un animal sauvage qui s’habitue aux humains.',
      etapes: ['Pense aux animaux qui vivent avec les humains.', 'Cherche le nom de cette action.'],
    }),
    libre(P.sedentaire, {
      q: 'Quel adjectif qualifie un groupe attaché de manière fixe à un lieu ?',
      accepted: ['sédentaire', 'sedentaire', 'sédentaires', 'sedentaires', 'sédentarisé', 'sedentarise'],
      erreurs: [
        ['nomade', 'Nomade veut dire le contraire.'],
        ['migrant', 'Un migrant se déplace d’un lieu dans un autre.'],
      ],
      indice: 'Pense au contraire de « nomade ».',
      etapes: ['Imagine des maisons occupées toute l’année.', 'Cherche le contraire d’un groupe qui se déplace.'],
    }),
  ],
  docs: [
    {
      title: 'Récit d’un village (texte imaginé)',
      lines: [
        'Autrefois, nos ancêtres suivaient les animaux et changeaient souvent de campement.',
        'Aujourd’hui, nos maisons restent au même endroit toute l’année.',
        'Nous semons du blé et nous gardons des chèvres près des maisons.',
        'Pour agrandir nos champs, nous avons coupé des arbres.',
      ],
      qs: [
        libre(P.nomade, {
          q: 'Quel mot du chapitre qualifie la vie des ancêtres, à la ligne 1 ?',
          accepted: ['nomade', 'nomades'],
          erreurs: [
            ['sédentaire', 'Les ancêtres changeaient de campement : ils ne restaient pas.'],
            ['agricole', 'La ligne 1 ne parle pas de champs.'],
          ],
          indice: 'Observe ce qu’ils changeaient souvent.',
          etapes: ['Lis la ligne 1.', 'Cherche le mot qui décrit une vie en déplacement.'],
        }),
        libre(P.sedentaire, {
          q: 'Quel mot du chapitre qualifie le groupe d’aujourd’hui, à la ligne 2 ?',
          accepted: ['sédentaire', 'sedentaire', 'sédentaires', 'sedentaires', 'sédentarisé', 'sedentarise'],
          erreurs: [
            ['nomade', 'Les maisons restent au même endroit : ce n’est pas nomade.'],
            ['migrant', 'Les habitants ne partent pas.'],
          ],
          indice: 'Observe ce que font les maisons.',
          etapes: ['Lis la ligne 2.', 'Cherche le contraire de la vie décrite à la ligne 1.'],
        }),
        libre(P.agriculture, {
          q: 'À la ligne 3, quelle activité les habitants font-ils en semant du blé ?',
          accepted: ['agriculture', 'l’agriculture', 'de l’agriculture'],
          erreurs: [
            ['élevage', 'L’élevage concerne les chèvres, pas le blé.'],
            ['cueillette', 'Semer, ce n’est pas seulement ramasser.'],
          ],
          indice: 'Pense à la culture des terres.',
          etapes: ['Repère le verbe « semer » à la ligne 3.', 'Nomme l’activité qui cultive la terre.'],
        }),
        libre(P.elevage, {
          q: 'À la ligne 3, quelle activité les habitants font-ils en gardant des chèvres ?',
          accepted: ['élevage', 'elevage', 'l’élevage', 'l’elevage', 'de l’élevage'],
          erreurs: [
            ['agriculture', 'Pour les animaux, le mot précis est différent.'],
            ['chasse', 'Les chèvres sont gardées, pas chassées.'],
          ],
          indice: 'Pense aux animaux domestiques.',
          etapes: ['Repère le mot « chèvres » à la ligne 3.', 'Nomme l’activité qui concerne ces animaux.'],
        }),
      ],
    },
    {
      title: 'Trois repères de domestication et d’agriculture',
      lines: [
        'Proche et Moyen-Orient : des chèvres domestiquées depuis 10 500 ans.',
        'Territoire de la France actuelle : premiers paysans il y a 7 500 ans.',
        'Afrique : l’âne aurait été domestiqué 5 000 ans avant notre ère.',
      ],
      qs: [
        libre(P.chevres, {
          q: 'Compare les lignes 1 et 3. Quel animal a été domestiqué le plus tôt ?',
          accepted: ['chèvre', 'la chèvre', 'chèvres', 'les chèvres', 'chevre', 'la chevre', 'chevres', 'les chevres'],
          erreurs: [
            ['âne', '5 000 ans avant notre ère, c’est environ 7 000 ans : c’est plus récent.'],
            ['blé', 'Le blé n’est pas un animal.'],
          ],
          indice: 'Compte les deux dates à partir d’aujourd’hui.',
          etapes: [
            'Ajoute environ 2 000 ans à 5 000 : l’âne date d’environ 7 000 ans.',
            'Compare ce nombre avec les 10 500 ans de la ligne 1.',
          ],
        }),
        libre(P.ane, {
          q: 'Quel verbe, à la ligne 3, montre que les chercheurs ne sont pas certains ?',
          accepted: ['aurait', 'aurait été', 'aurait été domestiqué'],
          erreurs: [
            ['domestiqué', '« Domestiqué » seul ne montre pas la prudence.'],
            ['été', 'Il faut le mot qui exprime l’incertitude.'],
          ],
          indice: 'Cherche le verbe qui finit par « -ait ».',
          etapes: ['Lis la ligne 3.', 'Repère le mot qui montre que ce n’est pas certain.'],
        }),
        libre(P.ane, {
          q: 'Sur quel continent l’âne aurait-il été domestiqué, d’après le texte ?',
          accepted: ['Afrique', 'l’Afrique', 'en Afrique'],
          erreurs: [
            ['Asie', 'La ligne 1 parle d’Orient pour les chèvres, pas pour l’âne.'],
            ['Europe', 'La ligne 2 parle de la France et des paysans.'],
          ],
          indice: 'Retrouve la ligne qui parle de l’âne.',
          etapes: ['Cherche le mot « âne » dans le texte.', 'Lis le début de sa ligne.'],
        }),
      ],
    },
  ],
};

// ——— Notion 3 : premiers États, premières écritures ———

export const REPERES_ETATS: readonly Repere[] = [
  { ...P.chevres, label: 'Chèvres domestiquées au Proche-Orient', annees: 10_500 },
  { ...P.invention, label: 'Invention de l’écriture en Mésopotamie', annees: depuis(-3300) },
  { ...P.egypte, label: 'Apparition de l’écriture en Égypte', annees: depuis(-3200) },
  { ...P.fin, label: 'Derniers usages des hiéroglyphes', annees: depuis(400) },
];

const SENS_ETATS: Sens = {
  type: 'histoire',
  text: 'En Mésopotamie, l’écriture est inventée quand les villes grandissent et que la société se complique.',
  source: 'bnf-cuneiforme',
  citation: P.invention.quote,
};

const etats: NotionGuidee = {
  id: 'h6-premiers-etats-ecritures',
  title: 'Premiers États, premières écritures',
  sens: SENS_ETATS,
  memo: [
    'Dans l’**Orient ancien**, l’écriture est liée à la naissance de la notion d’État : elle apparaît en Mésopotamie entre 3500 et 3300 avant notre ère ; en Égypte, vers 3200.',
    'En Mésopotamie, l’écriture naît dans des **cités-États** comme Uruk (Irak actuel) ; sur des tablettes d’argile, un **calame**, roseau à bout triangulaire, imprime des signes : ces signes **cunéiformes** ont une forme de coins ; à Uruk, ces tablettes forment des archives administratives.',
    'En Égypte, sous un **pharaon**, le souverain, des **scribes** rédigent ou copient des textes ; les signes de base sont les **hiéroglyphes**, utilisés jusque vers l’an 400 de notre ère ; au début, ils livrent des dates et des informations administratives ; le **papyrus** reste le support essentiel du livre.',
  ],
  faits: [
    fait(P.invention, {
      q: 'Quand l’écriture apparaît-elle en Mésopotamie ?',
      a: 'entre 3500 et 3300 avant notre ère',
      wrong: wrong(
        ['entre 3500 et 3300 après J.-C.', 'Attention : ces dates sont avant notre ère.'],
        ['il y a 300 000 ans', 'C’est la date d’apparition d’Homo sapiens.'],
        ['vers l’an 400 de notre ère', 'Vers cette date, les hiéroglyphes cessent d’être utilisés.'],
      ),
      gap: ['En Mésopotamie, l’écriture apparaît entre 3500 et ', ' avant notre ère.', ['3300', '3 300']],
      indice: 'Cherche une date avant notre ère, plus récente que 3500.',
      etapes: ['Distingue « avant notre ère » et « après J.-C. ».', 'Retrouve la période de la fin du 4e millénaire.'],
    }),
    fait(P.citesEtats, {
      q: 'Dans quel type de lieux l’écriture apparaît-elle en Mésopotamie ?',
      a: 'dans des cités-États',
      wrong: wrong(
        ['dans des campements de chasseurs', 'L’écriture est liée aux villes, pas aux campements.'],
        ['dans l’empire romain', 'L’empire romain est bien plus tardif.'],
        ['dans des grottes préhistoriques', 'Les premières écritures apparaissent dans des villes.'],
      ),
      gap: [
        'En Mésopotamie, l’écriture apparaît dans des lieux qui se gouvernent seuls : les ',
        '-États, comme Uruk.',
        ['cités', 'cites', 'cité', 'villes'],
      ],
      indice: 'Pense à ce qu’est Uruk, avec le territoire qui l’entoure.',
      etapes: ['Rappelle-toi que l’écriture est liée aux villes.', 'Cherche le nom de ces villes indépendantes.'],
    }),
    fait(P.citesEtats, {
      q: 'Dans quel pays actuel se trouve le site d’Uruk ?',
      a: 'en Irak',
      wrong: wrong(
        ['en Égypte', 'L’Égypte a ses propres écritures ; Uruk est en Mésopotamie.'],
        ['en France', 'La France n’appartient pas à l’Orient ancien.'],
        ['en Chine', 'La Chine est loin de la Mésopotamie.'],
      ),
      gap: ['Le site d’Uruk se trouve aujourd’hui en ', '.', ['Irak', 'Iraq']],
      indice: 'Ce pays occupe aujourd’hui une grande partie de la Mésopotamie.',
      etapes: ['Souviens-toi qu’Uruk est en Mésopotamie.', 'Cherche le pays actuel qui l’abrite.'],
    }),
    fait(P.argile, {
      q: 'Sur quel support écrit-on surtout en Mésopotamie ?',
      a: 'sur des tablettes d’argile',
      wrong: wrong(
        ['sur des rouleaux de papyrus', 'Le papyrus est le grand support de l’Égypte.'],
        ['sur du papier imprimé', 'L’imprimerie est une invention bien plus tardive.'],
        ['sur des écrans', 'Les écrans sont des objets modernes.'],
      ),
      gap: ['En Mésopotamie, on écrit surtout sur des tablettes d’', '.', ['argile']],
      indice: 'Pense à une terre molle où l’on appuie un outil.',
      etapes: [
        'Distingue le support de Mésopotamie de celui d’Égypte.',
        'Cherche une matière que l’on trouve dans le sol.',
      ],
    }),
    fait(P.calame, {
      q: 'Avec quel outil imprime-t-on les signes en forme de coins ?',
      a: 'avec un calame de roseau',
      wrong: wrong(
        ['avec une plume et de l’encre', 'Les signes sont imprimés dans l’argile.'],
        ['avec un burin sur du bois', 'L’outil est un roseau, et le support est l’argile.'],
        ['avec une machine à imprimer', 'Aucune machine de ce genre n’existe alors.'],
      ),
      gap: ['Les signes cunéiformes sont imprimés avec un ', ' de roseau.', ['calame', 'stylet', 'style']],
      indice: 'Cet outil est un roseau taillé.',
      etapes: ['Imagine un roseau taillé.', 'Appuie-le en pensée dans l’argile, puis nomme-le.'],
    }),
    fait(P.egypte, {
      q: 'Comment s’appellent les signes de base de l’écriture égyptienne ?',
      a: 'les hiéroglyphes',
      wrong: wrong(
        ['les signes cunéiformes', 'Le cunéiforme est l’écriture de la Mésopotamie.'],
        ['les lettres latines', 'L’alphabet latin est bien plus tardif.'],
        ['les chiffres arabes', 'Les chiffres arabes ne sont pas une écriture égyptienne.'],
      ),
      gap: ['En Égypte, les signes de base de l’écriture sont les ', '.', ['hiéroglyphes', 'hieroglyphes']],
      indice: 'Pense aux signes de l’Égypte ancienne.',
      etapes: ['Distingue l’Égypte de la Mésopotamie.', 'Retrouve le nom des signes figuratifs égyptiens.'],
    }),
    fait(P.pharaon, {
      q: 'Quel titre portent les souverains de l’Égypte ancienne ?',
      a: 'pharaon',
      wrong: wrong(
        ['empereur romain', 'L’empereur romain dirige Rome.'],
        ['consul', 'Le consul appartient à l’histoire de Rome.'],
        ['scribe', 'Le scribe écrit les textes : il ne règne pas.'],
      ),
      gap: [
        'En Égypte ancienne, les rois portent un titre particulier : ils sont appelés « ',
        ' ».',
        ['pharaon', 'pharaons'],
      ],
      indice: 'Pense au chef de l’Égypte ancienne.',
      etapes: ['Distingue le titre du métier.', 'Cherche le titre particulier de ce chef.'],
    }),
    fait(P.archives, {
      q: 'Que forment les milliers de tablettes inscrites trouvées à Uruk ?',
      a: 'des archives administratives',
      wrong: wrong(
        ['des recueils de poèmes', 'Ces tablettes servent surtout à gérer la cité.'],
        ['de simples décorations', 'Les tablettes sont des documents conservés.'],
        ['des récits de voyages', 'Ces tablettes ne racontent pas des voyages.'],
      ),
      gap: [
        'Les tablettes d’Uruk servent à gérer la cité : ce sont des archives ',
        '.',
        ['administratives', 'administrative', 'comptables', 'comptable'],
      ],
      indice: 'Pense à des documents qui aident à gérer.',
      etapes: ['Rappelle-toi à quoi sert l’écriture à Uruk.', 'Cherche le type de documents que l’on garde.'],
    }),
    fait(P.orient, {
      q: 'Dans quelle partie du monde ancien étudie-t-on les premiers États et les premières écritures ?',
      a: 'l’Orient ancien',
      wrong: wrong(
        ['l’empire romain', 'L’empire romain est bien plus tardif.'],
        ['la Gaule', 'La Gaule ne comprend ni l’Égypte ni la Mésopotamie.'],
        ['la Chine des Han', 'La Chine est loin de l’Égypte et de la Mésopotamie.'],
      ),
      gap: ['On étudie les premiers États dans le cadre de l’', ' ancien.', ['Orient']],
      indice: 'Pense à la direction où le soleil se lève.',
      etapes: ['Place l’Égypte et la Mésopotamie sur une carte.', 'Cherche le nom de cette grande région.'],
    }),
    fait(P.papyrus, {
      q: 'Quel support reste essentiel pour le livre en Égypte ?',
      a: 'le papyrus',
      wrong: wrong(
        ['la tablette d’argile', 'L’argile est le grand support de la Mésopotamie.'],
        ['le papier imprimé', 'L’imprimerie est bien plus tardive.'],
        ['l’écran', 'Les écrans sont des objets modernes.'],
      ),
      gap: ['En Égypte, le support essentiel du livre est le ', '.', ['papyrus']],
      indice: 'Pense aux rouleaux égyptiens.',
      etapes: ['Distingue le support de l’Égypte de celui d’Uruk.', 'Nomme la matière des rouleaux.'],
    }),
    fait(P.administratif, {
      q: 'Que livrent les premiers hiéroglyphes gravés sur des tablettes et des poteries ?',
      a: 'des dates et des informations administratives',
      wrong: wrong(
        ['des romans d’aventures', 'Ces objets ne livrent pas de romans.'],
        ['des recettes de cuisine', 'Ces objets livrent des dates et des informations de gestion.'],
        ['des cartes du monde entier', 'Ces objets ne livrent pas de carte du monde.'],
      ),
      gap: [
        'En Égypte, les premiers hiéroglyphes gravés livrent des dates et des informations ',
        '.',
        ['administratives', 'administrative'],
      ],
      indice: 'Pense à la gestion d’un pays.',
      etapes: ['Rappelle-toi à quoi sert l’écriture au début.', 'Cherche des renseignements utiles pour gérer.'],
    }),
    fait(P.etat, {
      q: 'L’invention de l’écriture est liée à la naissance de quelle idée ?',
      a: 'la notion d’État',
      wrong: wrong(
        ['la vie nomade', 'L’écriture naît dans des villes.'],
        ['la préhistoire', 'La préhistoire désigne la période d’avant l’écriture.'],
        ['la cueillette', 'La cueillette existait bien avant l’écriture.'],
      ),
      gap: ['L’invention de l’écriture est liée à la naissance de la notion d’', '.', ['État', 'Etat']],
      indice: 'Pense à un pouvoir qui organise un territoire.',
      etapes: ['Imagine des villes qui s’organisent.', 'Nomme le pouvoir qui les dirige.'],
    }),
  ],
  paires3: [
    ['Mésopotamie', 'écriture cunéiforme'],
    ['Égypte', 'hiéroglyphes'],
    ['pharaon', 'souverain d’Égypte'],
  ],
  paires5: [
    ['Uruk', 'cité de Mésopotamie'],
    ['calame', 'roseau pour écrire'],
    ['hiéroglyphes', 'signes d’Égypte'],
    ['scribe', 'rédige ou copie des textes'],
    ['pharaon', 'souverain d’Égypte'],
  ],
  ordre: ordre(
    REPERES_ETATS,
    'chèvres → écriture en Mésopotamie → écriture en Égypte → fin des hiéroglyphes',
    'Les dates avant notre ère sont les plus anciennes.',
    [
      'Place d’abord les chèvres : 10 500 ans.',
      'Range ensuite : Mésopotamie, vers 3300 ; Égypte, vers 3200 avant notre ère ; fin vers 400.',
    ],
  ),
  libres: [
    libre(P.calame, {
      q: 'Comment s’appelle l’écriture en forme de coins de la Mésopotamie ?',
      accepted: ['cunéiforme', 'cuneiforme', 'l’écriture cunéiforme', 'écriture cunéiforme', 'le cunéiforme'],
      erreurs: [
        ['hiéroglyphes', 'Les hiéroglyphes sont les signes de l’Égypte.'],
        ['alphabet', 'Cette écriture n’est pas un alphabet latin.'],
      ],
      indice: 'Pense à la forme des signes imprimés dans l’argile.',
      etapes: ['Pense aux signes imprimés dans l’argile.', 'Nomme leur écriture.'],
    }),
    libre(P.egypte, {
      q: 'Quels sont les signes de base de l’écriture égyptienne ?',
      accepted: [
        'hiéroglyphes',
        'hieroglyphes',
        'les hiéroglyphes',
        'les hieroglyphes',
        'des hiéroglyphes',
        'hiéroglyphe',
      ],
      erreurs: [
        ['cunéiformes', 'Les signes cunéiformes sont ceux de Mésopotamie.'],
        ['papyrus', 'Le papyrus est un support, pas un signe.'],
      ],
      indice: 'Pense au pays des pharaons.',
      etapes: ['Distingue le signe du support.', 'Nomme les signes de l’Égypte.'],
    }),
    libre(P.pharaon, {
      q: 'Quel titre particulier, autre que « roi », désigne le souverain de l’Égypte ancienne ?',
      accepted: ['pharaon', 'le pharaon', 'un pharaon'],
      erreurs: [
        ['roi de Sumer', 'Sumer est en Mésopotamie.'],
        ['empereur', 'Ce titre n’est pas celui de l’Égypte ancienne.'],
      ],
      indice: 'Pense à celui qui gouverne l’Égypte ancienne.',
      etapes: ['Distingue le mot « roi » du titre cherché.', 'Écris ce titre particulier.'],
    }),
    libre(P.scribe, {
      q: 'En Égypte ancienne, qui avait la fonction de rédiger ou de copier des textes ?',
      accepted: ['scribe', 'un scribe', 'le scribe', 'les scribes', 'scribes', 'copiste', 'un copiste', 'le copiste'],
      erreurs: [
        ['pharaon', 'Le pharaon est le souverain.'],
        ['marchand', 'Le marchand fait du commerce.'],
      ],
      indice: 'C’est une personne qui sait écrire.',
      etapes: ['Pense à un métier de l’écriture.', 'Nomme celui qui l’exerce.'],
    }),
    libre(P.argile, {
      q: 'Quelle matière sert surtout de support à l’écriture en Mésopotamie ?',
      accepted: ['argile', 'l’argile', 'de l’argile', 'glaise', 'la glaise', 'terre argileuse'],
      erreurs: [
        ['papyrus', 'Le papyrus est le support typique de l’Égypte.'],
        ['papier', 'Le papier n’est pas le support de la Mésopotamie.'],
      ],
      indice: 'C’est une terre molle quand elle est fraîche.',
      etapes: ['Pense aux tablettes d’Uruk.', 'Nomme leur matière.'],
    }),
    libre(P.calame, {
      q: 'Avec quel instrument en roseau imprime-t-on les signes cunéiformes ?',
      accepted: ['calame', 'le calame', 'un calame', 'stylet', 'un stylet', 'style'],
      erreurs: [
        ['plume', 'Les signes sont imprimés dans l’argile, pas écrits à la plume.'],
        ['burin', 'L’instrument cherché est un roseau taillé.'],
      ],
      indice: 'Pense à l’outil du scribe de Mésopotamie.',
      etapes: ['Pense au roseau taillé.', 'Écris le nom de cet instrument.'],
    }),
  ],
  docs: [
    {
      title: 'La tablette du magasin (texte imaginé)',
      lines: [
        'À Uruk, un homme appuie un roseau taillé dans une tablette d’argile fraîche.',
        'Il note le nombre de sacs de grain apportés au grand temple.',
        'La tablette est ensuite rangée avec d’autres pour être consultée plus tard.',
      ],
      qs: [
        libre(P.citesEtats, {
          q: 'Dans quelle région de l’Orient ancien se passe cette scène ?',
          accepted: [
            'Mésopotamie',
            'Mesopotamie',
            'la Mésopotamie',
            'en Mésopotamie',
            'Basse-Mésopotamie',
            'la Basse-Mésopotamie',
            'Sumer',
            'le pays de Sumer',
          ],
          erreurs: [
            ['Égypte', 'Uruk n’est pas une ville d’Égypte.'],
            ['Irak', 'L’Irak est le pays actuel : on cherche le nom de la région ancienne.'],
            ['Chine', 'La Chine ne fait pas partie de l’Orient ancien étudié.'],
          ],
          indice: 'Repère le nom de la ville à la ligne 1.',
          etapes: ['Lis le nom de la ville à la ligne 1.', 'Retrouve la région où elle se trouve.'],
        }),
        libre(P.calame, {
          q: 'Comment s’appelle le « roseau taillé » de la ligne 1 ?',
          accepted: ['calame', 'le calame', 'un calame', 'stylet', 'un stylet', 'style', 'un style'],
          erreurs: [
            ['pinceau', 'On appuie ce roseau dans l’argile, on ne peint pas.'],
            ['burin', 'Un burin n’est pas un roseau.'],
          ],
          indice: 'Cherche le nom de l’outil du scribe de Mésopotamie.',
          etapes: ['Relis la ligne 1.', 'Nomme cet outil qui marque l’argile.'],
        }),
        libre(P.calame, {
          q: 'Quel nom porte l’écriture que cet homme trace dans l’argile ?',
          accepted: ['cunéiforme', 'cuneiforme', 'écriture cunéiforme', 'l’écriture cunéiforme', 'le cunéiforme'],
          erreurs: [
            ['hiéroglyphes', 'Les hiéroglyphes sont les signes de l’Égypte.'],
            ['alphabet', 'Cette écriture n’est pas un alphabet latin.'],
          ],
          indice: 'Combine le lieu, l’argile et le roseau.',
          etapes: ['Repère la ville, le support et l’outil.', 'Nomme l’écriture qui réunit ces trois indices.'],
        }),
        libre(P.archives, {
          q: 'Quel nom donne-t-on à des documents que l’on garde, comme ces tablettes ?',
          accepted: ['archives', 'des archives', 'archives administratives', 'des archives administratives'],
          erreurs: [
            ['romans', 'Le texte parle de comptes de grain, pas d’histoires.'],
            ['décorations', 'Les tablettes sont rangées pour être consultées.'],
          ],
          indice: 'Pense à des documents conservés.',
          etapes: ['Lis la ligne 3.', 'Cherche le nom des documents que l’on garde.'],
        }),
      ],
    },
    {
      title: 'Deux scribes (texte imaginé)',
      lines: [
        'Ahmès copie un texte sur un rouleau de papyrus.',
        'Il trace des signes figuratifs : on reconnaît des êtres et des objets.',
        'Ibni tient un roseau taillé et une tablette d’argile fraîche.',
        'Il appuie le bout triangulaire du roseau pour marquer chaque signe.',
      ],
      qs: [
        libre(P.argile, {
          q: 'Lequel des deux scribes travaille comme en Mésopotamie ? Écris son prénom.',
          accepted: ['Ibni'],
          erreurs: [
            ['Ahmès', 'Le papyrus est le grand support de l’Égypte.'],
            ['les deux', 'Un seul écrit sur de l’argile.'],
          ],
          indice: 'Compare les deux supports.',
          etapes: ['Compare le papyrus et l’argile.', 'Choisis le support de Mésopotamie.'],
        }),
        libre(P.figuratifs, {
          q: 'Comment appelle-t-on les signes figuratifs qu’Ahmès trace en Égypte ?',
          accepted: ['hiéroglyphes', 'hieroglyphes', 'les hiéroglyphes', 'des hiéroglyphes', 'les hieroglyphes'],
          erreurs: [
            ['cunéiformes', 'Les signes cunéiformes ont la forme de coins.'],
            ['lettres latines', 'L’alphabet latin est bien plus tardif.'],
          ],
          indice: 'Retrouve le nom des signes égyptiens.',
          etapes: ['Lis les lignes 1 et 2.', 'Associe ces signes à leur pays.'],
        }),
        libre(P.calame, {
          q: 'Ibni trace une écriture dite « cunéiforme ». Complète : ce mot veut dire « en forme de … ».',
          accepted: [
            'coins',
            'coin',
            'de coins',
            'de coin',
            'des coins',
            'un coin',
            'en forme de coins',
            'en forme de coin',
            'clous',
            'clou',
            'de clous',
            'de clou',
            'des clous',
            'un clou',
            'en forme de clous',
            'en forme de clou',
          ],
          erreurs: [
            ['roseau', 'Le roseau est l’outil : on cherche la forme des signes.'],
            ['êtres vivants', 'Ces signes figuratifs sont ceux d’Ahmès.'],
          ],
          indice: 'Pense aux marques laissées par le bout du roseau.',
          etapes: [
            'Repère l’outil d’Ibni aux lignes 3 et 4.',
            'Imagine la forme des marques qu’il laisse dans l’argile.',
          ],
        }),
      ],
    },
  ],
};

export const NOTIONS: readonly NotionGuidee[] = [debuts, neolithique, etats];
const REPERES = [REPERES_DEBUTS, REPERES_NEOLITHIQUE, REPERES_ETATS];

/** Les sources des repères à ranger s'ajoutent à celles des questions. */
export const SKILLS: readonly Skill[] = NOTIONS.map((n, i) => {
  const skill = notionGuidee(n, SOURCE, CREDIT, { source: PROG, version: 2 });
  const reperes = (REPERES[i] ?? []).flatMap((r) => (r.source ? [r.source] : []));
  return {
    ...skill,
    lesson: { ...skill.lesson, sources: [...new Set([...(skill.lesson.sources ?? []), ...reperes])] },
  };
});
